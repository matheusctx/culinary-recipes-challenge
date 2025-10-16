import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createRouter, createWebHistory } from 'vue-router'
import Login from '../../src/views/Login.vue'
import api from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  default: {
    post: vi.fn()
  }
}))

const mockLogin = vi.fn()

vi.mock('../../src/store/user', () => ({
  useUserStore: () => ({
    login: mockLogin
  })
}))

vi.spyOn(window, 'alert').mockImplementation(() => {})

describe('Login.vue', () => {
  let router: ReturnType<typeof createRouter>

  beforeEach(() => {
    vi.clearAllMocks()
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/dashboard', component: { template: '<div>Dashboard</div>' } },
        { path: '/cadastro-usuario', component: { template: '<div>Cadastro</div>' } },
      ],
    })
  })

  const mountComponent = () =>
    mount(Login, {
      global: {
        plugins: [router],
      },
    })

  it('exibe erro se login falhar', async () => {
    ;vi.mocked(api.post).mockRejectedValueOnce({
      response: { data: { message: 'Usuário ou senha inválidos' } },
    })

    const wrapper = mountComponent()

    await wrapper.find('#login').setValue('user')
    await wrapper.find('#senha').setValue('123456')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.text()).toContain('Usuário ou senha inválidos')
  })

  it('faz login com sucesso e chama store.login', async () => {
    const mockUsuario = { id: 1, nome: 'Matheus' }
    const mockToken = 'token123'

    ;vi.mocked(api.post).mockResolvedValueOnce({
      data: { usuario: mockUsuario, token: mockToken }
    })

    const wrapper = mountComponent()
    await wrapper.vm.$router.isReady()

    await wrapper.find('#login').setValue('matheus123')
    await wrapper.find('#senha').setValue('123456')
    await wrapper.find('form').trigger('submit.prevent')

    await wrapper.vm.$nextTick()

    expect(mockLogin).toHaveBeenCalledWith(mockUsuario, mockToken)
  })
})
