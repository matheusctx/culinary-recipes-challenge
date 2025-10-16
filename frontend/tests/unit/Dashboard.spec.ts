import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Dashboard from '../../src/views/Dashboard.vue'
import { createTestingPinia } from '@pinia/testing'
import api from '../../src/services/api'
import { useUserStore } from '../../src/store/user'
import { createRouter, createWebHistory } from 'vue-router'

import Login from '../../src/views/Login.vue'
import CadastroReceita from '../../src/views/CadastroReceita.vue'
import EdicaoReceita from '../../src/views/EdicaoReceita.vue'

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({
      data: [
        { id: 1, nome: 'Bolo', ingredientes: 'Farinha, Ovos', modo_preparo: 'Misturar', tempo_preparo_minutos: 60, porcoes: 8 },
      ],
    }),
    delete: vi.fn(),
  },
}))


describe('Dashboard.vue', () => {
  let router: any
  let wrapper: any
  let store: any

  const mockReceitas = [
    { id: 1, nome: 'Bolo', ingredientes: 'Farinha, Ovo', modo_preparo: 'Misturar e assar', tempo_preparo_minutos: 60, porcoes: 8 },
    { id: 2, nome: 'Salada', ingredientes: 'Alface, Tomate', modo_preparo: 'Misturar', tempo_preparo_minutos: 10, porcoes: 2 },
  ]

  beforeEach(async () => {
    const pinia = createTestingPinia({ stubActions: false })
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', name: 'Login', component: Login },
        { path: '/cadastro-receita', name: 'CadastroReceita', component: CadastroReceita },
        { path: '/edicao-receita/:id', name: 'EdicaoReceita', component: EdicaoReceita },
      ],
    })
    
    wrapper = mount(Dashboard, {
      global: {
        plugins: [pinia, router],
      },
    })

    store = useUserStore()
    store.token = 'mockToken'

    await router.isReady()
  })


  it('carrega receitas com sucesso', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ data: mockReceitas })
    await wrapper.vm.fetchReceitas()
    expect(wrapper.vm.receitas.length).toBe(2)
    expect(wrapper.text()).toContain('Bolo')
    expect(wrapper.text()).toContain('Salada')
  })

  it('exibe mensagem de erro ao falhar fetch', async () => {
    vi.spyOn(api, 'get').mockRejectedValue({ response: { data: { message: 'Erro de teste' } } })
    await wrapper.vm.fetchReceitas()
    expect(wrapper.text()).toContain('Erro de teste')
  })

  it('navega para cadastro de receita', async () => {
    const pushSpy = vi.spyOn(wrapper.vm.$router, 'push')
    await wrapper.find('button.add').trigger('click')
    expect(pushSpy).toHaveBeenCalledWith('/cadastro-receita')
  })

  it('navega para edição de receita', async () => {
    const pushSpy = vi.spyOn(wrapper.vm.$router, 'push')
    await wrapper.vm.editReceita(1)
    expect(pushSpy).toHaveBeenCalledWith('/edicao-receita/1')
  })

  it('faz logout do usuário', async () => {
    const pushSpy = vi.spyOn(wrapper.vm.$router, 'push')
    const logoutSpy = vi.spyOn(store, 'logout')
    await wrapper.vm.logoutUser()
    expect(logoutSpy).toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalledWith('/')
  })

  it('deleta receita com sucesso', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.spyOn(api, 'delete').mockResolvedValue({})
    wrapper.vm.receitas = [...mockReceitas]
    await wrapper.vm.deleteReceita(1)
    expect(wrapper.vm.receitas.length).toBe(1)
    expect(wrapper.vm.receitas[0].id).toBe(2)
  })

  it('não deleta receita se cancelar confirmação', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    wrapper.vm.receitas = [...mockReceitas]
    await wrapper.vm.deleteReceita(1)
    expect(wrapper.vm.receitas.length).toBe(2)
  })
})
