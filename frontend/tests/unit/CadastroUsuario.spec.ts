import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import CadastroUsuario from '../../src/views/CadastroUsuario.vue'
import api from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  default: {
    post: vi.fn()
  }
}))

vi.spyOn(window, 'alert').mockImplementation(() => {})

describe('CadastroUsuario.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const mountComponent = () => {
    const router = createRouter({
      history: createWebHistory(),
      routes: [{ path: '/', component: { template: '<div>Login</div>' } }],
    })
    return mount(CadastroUsuario, {
      global: {
        plugins: [router],
      },
    })
  }

  it('exibe erro se as senhas não coincidirem', async () => {
    const wrapper = mountComponent()

    await wrapper.find('#senha').setValue('123456')
    await wrapper.find('#confirmarSenha').setValue('654321')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.text()).toContain('As senhas não coincidem')
  })

  it('cadastra usuário com sucesso', async () => {
    ;vi.mocked(api.post).mockResolvedValueOnce({
      data: { message: 'Usuário criado com sucesso' },
    })

    const wrapper = mountComponent()

    await wrapper.find('#nome').setValue('Matheus')
    await wrapper.find('#login').setValue('matheus123')
    await wrapper.find('#senha').setValue('123456')
    await wrapper.find('#confirmarSenha').setValue('123456')
    await wrapper.find('form').trigger('submit.prevent')

    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      nome: 'Matheus',
      login: 'matheus123',
      senha: '123456',
    })

    expect(window.alert).toHaveBeenCalledWith('Usuário cadastrado com sucesso!')
  })

  it('exibe erro se o backend retornar erro', async () => {
    ;vi.mocked(api.post).mockRejectedValueOnce({
      response: { data: { message: 'Login já existente' } },
    })

    const wrapper = mountComponent()

    await wrapper.find('#nome').setValue('Matheus')
    await wrapper.find('#login').setValue('matheus123')
    await wrapper.find('#senha').setValue('123456')
    await wrapper.find('#confirmarSenha').setValue('123456')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.text()).toContain('Login já existente')
  })
})
