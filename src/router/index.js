import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Funcionarios from '../views/Funcionarios.vue'
import Frequencias from '../views/Frequencias.vue'
import FrequenciaServidores from '../views/FrequenciaServidores.vue'
import RelatorioServidores from '../views/RelatorioServidores.vue'
import Relatorios from '../views/Relatorios.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard
    },
    {
      path: '/funcionarios',
      name: 'funcionarios',
      component: Funcionarios
    },
    {
      path: '/frequencias',
      name: 'frequencias',
      component: Frequencias
    },
    {
      path: '/freq-servidores',
      name: 'frequencia-servidores',
      component: FrequenciaServidores
    },
    {
      path: '/relatorio-servidores',
      name: 'relatorio-servidores',
      component: RelatorioServidores
    },
    {
      path: '/relatorios',
      name: 'relatorios',
      component: Relatorios
    }
  ]
})

export default router
