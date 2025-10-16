import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import EdicaoReceita from '../../src/views/EdicaoReceita.vue'
import api from '../../src/services/api'
import { createMemoryHistory, createRouter } from 'vue-router'

vi.mock('../../src/services/api', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
  },
}))

describe('EdicaoReceita.vue', () => {
  let wrapper: any
  let router: any

  const mockReceita = {
    id: 1,
    nome: 'Bolo de Cenoura',
    ingredientes: 'Farinha, Ovos, Cenoura',
    modo_preparo: 'Misturar e assar',
    tempo_preparo_minutos: 60,
    porcoes: 8,
  }

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/dashboard', name: 'Dashboard', component: { template: '<div>Dashboard</div>' } },
        { path: '/edicao-receita/:id', name: 'EdicaoReceita', component: EdicaoReceita },
      ],
    })

    await router.push('/edicao-receita/1')
    await router.isReady()

    wrapper = mount(EdicaoReceita, {
      global: {
        plugins: [router],
      },
    })

    ;(api.get as any).mockResolvedValue({ data: mockReceita })

    await flushPromises()
  })


  it('renderiza os campos corretamente', () => {
    expect(wrapper.find('input#nome').exists()).toBe(true)
    expect(wrapper.find('textarea#ingredientes').exists()).toBe(true)
    expect(wrapper.find('textarea#modo_preparo').exists()).toBe(true)
    expect(wrapper.find('input#tempo_preparo_minutos').exists()).toBe(true)
    expect(wrapper.find('input#porcoes').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
    expect(wrapper.find('button[type="button"]').exists()).toBe(true)
  })

  it('carrega a receita com sucesso', () => {
    expect(wrapper.find('input#nome').element.value).toBe(mockReceita.nome)
    expect(wrapper.find('textarea#ingredientes').element.value).toBe(mockReceita.ingredientes)
    expect(wrapper.find('textarea#modo_preparo').element.value).toBe(mockReceita.modo_preparo)
    expect(Number(wrapper.find('input#tempo_preparo_minutos').element.value)).toBe(mockReceita.tempo_preparo_minutos)
    expect(Number(wrapper.find('input#porcoes').element.value)).toBe(mockReceita.porcoes)
  })

  it('atualiza receita com sucesso', async () => {
    ;(api.put as any).mockResolvedValue({})

    await wrapper.find('input#nome').setValue('Bolo de Chocolate')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(api.put).toHaveBeenCalledWith('/receitas/1', {
      nome: 'Bolo de Chocolate',
      ingredientes: mockReceita.ingredientes,
      modo_preparo: mockReceita.modo_preparo,
      tempo_preparo_minutos: mockReceita.tempo_preparo_minutos,
      porcoes: mockReceita.porcoes,
    })
    expect(wrapper.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')
  })

  it('exibe erro se o backend retornar erro', async () => {
    ;(api.put as any).mockRejectedValue({
      response: { data: { message: 'Erro de teste' } },
    })

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.text()).toContain('Erro de teste')
  })

  it('cancela a edição e volta para dashboard', async () => {
    await wrapper.find('button[type="button"]').trigger('click')
    await flushPromises()

    expect(wrapper.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')
  })
})
