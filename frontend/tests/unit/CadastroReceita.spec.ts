import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CadastroReceita from '../../src/views/CadastroReceita.vue'
import api from '../../src/services/api'
import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'

vi.mock('../../src/services/api', () => ({
  default: {
    post: vi.fn(),
  },
}))

describe('CadastroReceita.vue', () => {
  let wrapper: any
  let router: any

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/dashboard', name: 'Dashboard', component: { template: '<div>Dashboard</div>' } },
      ],
    })

    wrapper = mount(CadastroReceita, {
      global: {
        plugins: [router],
      },
    })

    await router.isReady()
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

  it('cadastra receita com sucesso', async () => {
    ;(api.post as any).mockResolvedValue({})

    await wrapper.find('input#nome').setValue('Bolo de Cenoura')
    await wrapper.find('textarea#ingredientes').setValue('Farinha, Ovos, Cenoura')
    await wrapper.find('textarea#modo_preparo').setValue('Misturar e assar')
    await wrapper.find('input#tempo_preparo_minutos').setValue(60)
    await wrapper.find('input#porcoes').setValue(8)

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(api.post).toHaveBeenCalledWith('/receitas', {
      nome: 'Bolo de Cenoura',
      ingredientes: 'Farinha, Ovos, Cenoura',
      modo_preparo: 'Misturar e assar',
      tempo_preparo_minutos: 60,
      porcoes: 8,
    })
    expect(wrapper.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')
  })

  it('exibe erro se o backend retornar erro', async () => {
    ;(api.post as any).mockRejectedValue({
      response: { data: { message: 'Erro de teste' } },
    })

    await wrapper.find('input#nome').setValue('Bolo')
    await wrapper.find('textarea#ingredientes').setValue('Farinha, Ovos')
    await wrapper.find('textarea#modo_preparo').setValue('Misturar')
    await wrapper.find('input#tempo_preparo_minutos').setValue(60)
    await wrapper.find('input#porcoes').setValue(8)

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.text()).toContain('Erro de teste')
  })

  it('cancela a criação e volta para dashboard', async () => {
    await wrapper.find('button[type="button"]').trigger('click')
    await flushPromises()

    expect(wrapper.vm.$router.currentRoute.value.fullPath).toBe('/dashboard')
  })
})
