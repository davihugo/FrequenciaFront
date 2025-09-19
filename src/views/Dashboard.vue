<template>
  <div class="dashboard">
    <div class="stats-grid">
      <div class="stat-card card p-6">
        <div class="stat-content">
          <div class="stat-info">
            <h3 class="stat-title">Funcionários Ativos</h3>
            <p class="stat-value">{{ stats.funcionariosAtivos }}</p>
          </div>
          <div class="stat-icon">
            <UsersIcon />
          </div>
        </div>
      </div>
      
      <div class="stat-card card p-6">
        <div class="stat-content">
          <div class="stat-info">
            <h3 class="stat-title">Presentes Hoje</h3>
            <p class="stat-value text-success">{{ stats.presentesHoje }}</p>
          </div>
          <div class="stat-icon success">
            <CheckCircleIcon />
          </div>
        </div>
      </div>
      
      <div class="stat-card card p-6">
        <div class="stat-content">
          <div class="stat-info">
            <h3 class="stat-title">Faltas Hoje</h3>
            <p class="stat-value text-danger">{{ stats.faltasHoje }}</p>
          </div>
          <div class="stat-icon danger">
            <XCircleIcon />
          </div>
        </div>
      </div>
      
      <div class="stat-card card p-6">
        <div class="stat-content">
          <div class="stat-info">
            <h3 class="stat-title">Atestados Hoje</h3>
            <p class="stat-value text-warning">{{ stats.atestadosHoje }}</p>
          </div>
          <div class="stat-icon warning">
            <DocumentTextIcon />
          </div>
        </div>
      </div>
    </div>

    <div class="dashboard-content">
      <div class="today-section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Frequência de Hoje</h2>
            <div class="card-actions">
              <button @click="carregarFrequenciaHoje" class="btn btn-outline">
                <ArrowPathIcon class="btn-icon" />
                Atualizar
              </button>
            </div>
          </div>
          
          <div class="card-body">
            <div v-if="loading" class="loading-state">
              <div class="spinner"></div>
              <p>Carregando...</p>
            </div>
            
            <div v-else-if="frequenciaHoje.length === 0" class="empty-state">
              <CalendarDaysIcon class="empty-icon" />
              <p>Nenhum registro de frequência encontrado para hoje</p>
            </div>
            
            <div v-else class="frequency-table">
              <table class="table">
                <thead>
                  <tr>
                    <th>Funcionário</th>
                    <th>Status</th>
                    <th>Entrada</th>
                    <th>Saída</th>
                    <th>Horas</th>
                    <th>Observação</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="freq in frequenciaHoje" :key="freq.id">
                    <td class="font-medium">{{ getNomeFuncionario(freq.funcionarioId) }}</td>
                    <td>
                      <span :class="['badge', getBadgeClass(freq.status)]">
                        {{ getStatusText(freq.status) }}
                      </span>
                    </td>
                    <td>{{ formatHora(freq.horaEntrada) }}</td>
                    <td>{{ formatHora(freq.horaSaida) }}</td>
                    <td>{{ formatHoras(freq.horasTrabalhadas) }}</td>
                    <td class="text-sm text-secondary">{{ freq.observacao || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Ações Rápidas</h2>
          </div>
          
          <div class="card-body">
            <div class="actions-grid">
              <RouterLink to="/frequencias" class="action-card">
                <CalendarDaysIcon class="action-icon" />
                <h3>Registrar Frequência</h3>
                <p>Adicionar novo registro de frequência</p>
              </RouterLink>
              
              <RouterLink to="/funcionarios" class="action-card">
                <UsersIcon class="action-icon" />
                <h3>Gerenciar Funcionários</h3>
                <p>Cadastrar e editar funcionários</p>
              </RouterLink>
              
              <RouterLink to="/relatorios" class="action-card">
                <DocumentChartBarIcon class="action-icon" />
                <h3>Relatórios</h3>
                <p>Visualizar relatórios e estatísticas</p>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import {
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  ArrowPathIcon,
  DocumentChartBarIcon
} from '@heroicons/vue/24/outline'
import { funcionarioService, frequenciaService, utils } from '../services/api'
import { useAlert } from '../composables/useAlert'
import { format } from 'date-fns'

const loading = ref(false)
const stats = ref({
  funcionariosAtivos: 0,
  presentesHoje: 0,
  faltasHoje: 0,
  atestadosHoje: 0
})
const frequenciaHoje = ref([])
const funcionarios = ref([])

const { showError, showSuccess, showInfo } = useAlert()

const carregarEstatisticas = async () => {
  try {
    const response = await funcionarioService.listar()
    funcionarios.value = response.data
    stats.value.funcionariosAtivos = response.data.length
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error)
    showError('Erro ao carregar estatísticas')
  }
}

const carregarFrequenciaHoje = async () => {
  loading.value = true
  try {
    const hoje = format(new Date(), 'yyyy-MM-dd')
    const response = await frequenciaService.buscarPorData(hoje)
    frequenciaHoje.value = response.data
    
    const presentes = response.data.filter(f => f.status === 'P').length
    const faltas = response.data.filter(f => f.status === 'F').length
    const atestados = response.data.filter(f => f.status === 'A').length
    
    stats.value.presentesHoje = presentes
    stats.value.faltasHoje = faltas
    stats.value.atestadosHoje = atestados
    
    if (response.data.length > 0) {
      showInfo(`${response.data.length} registro(s) de frequência carregados para hoje`, 'Dados Atualizados')
    }
  } catch (error) {
    console.error('Erro ao carregar frequência de hoje:', error)
    showError('Erro ao carregar frequências de hoje')
    frequenciaHoje.value = []
  } finally {
    loading.value = false
  }
}

const getBadgeClass = (status) => {
  return utils.getBadgeStatus(status).class
}

const getStatusText = (status) => {
  return utils.getBadgeStatus(status).text
}

const formatHora = (hora) => {
  return utils.formatarHora(hora) || '-'
}

const formatHoras = (horas) => {
  if (!horas) return '-'
  return `${horas.toFixed(1)}h`
}

const getNomeFuncionario = (funcionarioId) => {
  const funcionario = funcionarios.value.find(f => f.id == funcionarioId)
  return funcionario ? funcionario.nome : 'Funcionário não encontrado'
}

onMounted(async () => {
  await Promise.all([
    carregarEstatisticas(),
    carregarFrequenciaHoje()
  ])
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.stat-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--background-color);
}

.stat-icon svg {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--text-secondary);
}

.stat-icon.success {
  background: rgb(16 185 129 / 0.1);
}

.stat-icon.success svg {
  color: var(--success-color);
}

.stat-icon.danger {
  background: rgb(239 68 68 / 0.1);
}

.stat-icon.danger svg {
  color: var(--danger-color);
}

.stat-icon.warning {
  background: rgb(245 158 11 / 0.1);
}

.stat-icon.warning svg {
  color: var(--warning-color);
}

.dashboard-content {
  display: grid;
  gap: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

.card-body {
  padding: 1.5rem;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: var(--text-secondary);
}

.spinner {
  width: 2rem;
  height: 2rem;
  border: 2px solid var(--border-color);
  border-top: 2px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  width: 3rem;
  height: 3rem;
  color: var(--text-secondary);
  margin-bottom: 1rem;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.2s;
}

.action-card:hover {
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.action-icon {
  width: 2.5rem;
  height: 2.5rem;
  color: var(--primary-color);
  margin-bottom: 1rem;
}

.action-card h3 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
}

.action-card p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
