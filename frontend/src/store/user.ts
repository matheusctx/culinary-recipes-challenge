import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    usuario: JSON.parse(localStorage.getItem('usuario') || 'null') as null | { id: number; login: string; nome?: string },
    token: localStorage.getItem('token') || null
  }),
  actions: {
    login(userData: { id: number; login: string; nome?: string }, token: string) {
      this.usuario = userData
      this.token = token
      localStorage.setItem('usuario', JSON.stringify(userData))
      localStorage.setItem('token', token)
    },
    logout() {
      this.usuario = null
      this.token = null
      localStorage.removeItem('usuario')
      localStorage.removeItem('token')
    }
  }
})
