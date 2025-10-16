import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import CadastroUsuario from '../views/CadastroUsuario.vue'
import Dashboard from '../views/Dashboard.vue'
import CadastroReceita from '../views/CadastroReceita.vue'
import EdicaoReceita from '../views/EdicaoReceita.vue'

const routes = [
  { path: '/', name: 'Login', component: Login },
  { path: '/cadastro-usuario', name: 'CadastroUsuario', component: CadastroUsuario },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard },
  { path: '/cadastro-receita', name: 'CadastroReceita', component: CadastroReceita },
  { path: '/edicao-receita/:id', name: 'EdicaoReceita', component: EdicaoReceita },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
