import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createTestingPinia } from '@pinia/testing'

import Dashboard from '../../src/views/Dashboard.vue'
import CadastroReceita from '../../src/views/CadastroReceita.vue'
import EdicaoReceita from '../../src/views/EdicaoReceita.vue'

import api from '../../src/services/api'
import { useUserStore } from '../../src/store/user'

vi.mock('../../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('Integração de Receitas', () => {
  let router: any
  let store: any

  const mockReceitas = [
    { id: 1, nome: 'Bolo', ingredientes: 'Farinha, Ovos', modo_preparo: 'Misturar', tempo_preparo_minutos: 60, porcoes: 8 },
    { id: 2, nome: 'Salada', ingredientes: 'Alface, Tomate', modo_preparo: 'Misturar', tempo_preparo_minutos: 10, porcoes: 2 },
  ]

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'Dashboard', component: Dashboard },
        { path: '/cadastro-receita', name: 'CadastroReceita', component: CadastroReceita },
        { path: '/edicao-receita/:id', name: 'EdicaoReceita', component: EdicaoReceita }
      ],
    })

    store = useUserStore()
    store.token = 'mockToken'

    await router.push('/')
    await router.isReady()
  })

  it('fluxo completo: listar -> criar -> editar', async () => {
    ;(api.get as any).mockResolvedValue({ data: mockReceitas })

    const wrapperDashboard = mount(Dashboard, {
      global: {
        plugins: [router, createTestingPinia({ stubActions: false })],
      },
    })

    await flushPromises()

    expect(wrapperDashboard.text()).toContain('Bolo')
    expect(wrapperDashboard.text()).toContain('Salada')

    await wrapperDashboard.find('button.add').trigger('click')
    await flushPromises()
    expect(wrapperDashboard.vm.$router.currentRoute.value.fullPath).toBe('/cadastro-receita')

    const wrapperCadastro = mount(CadastroReceita, {
      global: {
        plugins: [router],
      },
    })

    ;(api.post as any).mockResolvedValue({})

    await wrapperCadastro.find('input#nome').setValue('Torta')
    await wrapperCadastro.find('textarea#ingredientes').setValue('Farinha, Ovos, Chocolate')
    await wrapperCadastro.find('textarea#modo_preparo').setValue('Misturar e assar')
    await wrapperCadastro.find('input#tempo_preparo_minutos').setValue(90)
    await wrapperCadastro.find('input#porcoes').setValue(6)

    await wrapperCadastro.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(api.post).toHaveBeenCalledWith('/receitas', {
      nome: 'Torta',
      ingredientes: 'Farinha, Ovos, Chocolate',
      modo_preparo: 'Misturar e assar',
      tempo_preparo_minutos: 90,
      porcoes: 6,
    })
    expect(wrapperCadastro.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')

    ;(api.get as any).mockResolvedValue({ data: mockReceitas[0] })
    ;(api.put as any).mockResolvedValue({})

    await router.push('/edicao-receita/1')
    await router.isReady()

    const wrapperEdicao = mount(EdicaoReceita, {
      global: {
        plugins: [router],
      },
    })
    await flushPromises()

    const nomeInput = wrapperEdicao.find('input#nome').element as HTMLInputElement
    expect(nomeInput.value).toBe('Bolo')

    await wrapperEdicao.find('input#nome').setValue('Bolo Atualizado')
    await wrapperEdicao.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(api.put).toHaveBeenCalledWith('/receitas/1', {
      nome: 'Bolo Atualizado',
      ingredientes: 'Farinha, Ovos',
      modo_preparo: 'Misturar',
      tempo_preparo_minutos: 60,
      porcoes: 8,
    })
    expect(wrapperEdicao.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')
  })
})
