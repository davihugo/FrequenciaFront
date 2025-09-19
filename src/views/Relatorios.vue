<template>
  <div class="relatorios">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Relatórios</h1>
      </div>
    </div>

    <div class="filters card p-4 mb-6">
      <div class="filters-grid">
        <div class="form-group">
          <label class="form-label">Tipo de Relatório</label>
          <select v-model="tipoRelatorio" class="form-select" @change="resetarFiltros">
            <option value="mensal">Relatório Mensal</option>
            <option value="periodo">Relatório por Período</option>
            <option value="departamento">Relatório por Departamento</option>
            <option value="estatisticas">Estatísticas Funcionário</option>
          </select>
        </div>
        
        <div v-if="tipoRelatorio === 'mensal'" class="form-group">
          <label class="form-label">Funcionário</label>
          <select v-model="filtros.funcionarioId" class="form-select">
            <option value="">Selecione um funcionário</option>
            <option v-for="func in funcionarios" :key="func.id" :value="func.id">
              {{ func.nome }}
            </option>
          </select>
        </div>
        
        <div v-if="tipoRelatorio === 'mensal'" class="form-group">
          <label class="form-label">Mês</label>
          <select v-model="filtros.mes" class="form-select">
            <option v-for="(nome, num) in meses" :key="num" :value="num">
              {{ nome }}
            </option>
          </select>
        </div>
        
        <div v-if="tipoRelatorio === 'mensal'" class="form-group">
          <label class="form-label">Ano</label>
          <select v-model="filtros.ano" class="form-select">
            <option v-for="ano in anos" :key="ano" :value="ano">
              {{ ano }}
            </option>
          </select>
        </div>
        
        <div v-if="tipoRelatorio === 'periodo' || tipoRelatorio === 'estatisticas'" class="form-group">
          <label class="form-label">Funcionário</label>
          <select v-model="filtros.funcionarioId" class="form-select">
            <option value="">Selecione um funcionário</option>
            <option v-for="func in funcionarios" :key="func.id" :value="func.id">
              {{ func.nome }}
            </option>
          </select>
        </div>
        
        <div v-if="tipoRelatorio === 'periodo' || tipoRelatorio === 'departamento' || tipoRelatorio === 'estatisticas'" class="form-group">
          <label class="form-label">Data Início</label>
          <input v-model="filtros.dataInicio" type="date" class="form-input" />
        </div>
        
        <div v-if="tipoRelatorio === 'periodo' || tipoRelatorio === 'departamento' || tipoRelatorio === 'estatisticas'" class="form-group">
          <label class="form-label">Data Fim</label>
          <input v-model="filtros.dataFim" type="date" class="form-input" />
        </div>
        
        <div v-if="tipoRelatorio === 'departamento'" class="form-group">
          <label class="form-label">Departamento</label>
          <select v-model="filtros.departamento" class="form-select">
            <option value="">Selecione um departamento</option>
            <option v-for="dept in departamentos" :key="dept" :value="dept">
              {{ dept }}
            </option>
          </select>
        </div>
      </div>
      
      <div class="filter-actions">
        <button @click="gerarRelatorio" class="btn btn-primary" :disabled="loading">
          <DocumentChartBarIcon class="btn-icon" />
          {{ loading ? 'Gerando...' : 'Gerar Relatório' }}
        </button>
      </div>
    </div>

    <div v-if="relatorioMensal && tipoRelatorio === 'mensal'" class="relatorio-mensal card">
      <div class="card-header">
        <h2 class="card-title">Relatório Mensal</h2>
        <div class="card-info">
          {{ getNomeFuncionario(relatorioMensal.funcionarioId) }} - 
          {{ meses[relatorioMensal.mes] }}/{{ relatorioMensal.ano }}
        </div>
      </div>
      
      <div class="card-body">
        <div class="resumo-grid mb-6">
          <div class="resumo-card">
            <div class="resumo-valor text-success">{{ relatorioMensal.totalPresencas }}</div>
            <div class="resumo-label">Presenças</div>
          </div>
          
          <div class="resumo-card">
            <div class="resumo-valor text-danger">{{ relatorioMensal.totalFaltas }}</div>
            <div class="resumo-label">Faltas</div>
          </div>
          
          <div class="resumo-card">
            <div class="resumo-valor text-primary">{{ relatorioMensal.totalHorasTrabalhadas?.toFixed(1) || 0 }}h</div>
            <div class="resumo-label">Horas Trabalhadas</div>
          </div>
          
          <div class="resumo-card">
            <div class="resumo-valor text-warning">{{ relatorioMensal.totalHorasExtras?.toFixed(1) || 0 }}h</div>
            <div class="resumo-label">Horas Extras</div>
          </div>
          
          <div class="resumo-card">
            <div class="resumo-valor text-info">{{ relatorioMensal.percentualPresenca?.toFixed(1) || 0 }}%</div>
            <div class="resumo-label">% Presença</div>
          </div>
        </div>
        
        <div v-if="relatorioMensal.frequencias?.length > 0" class="detalhes">
          <h3 class="mb-4">Detalhamento</h3>
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Entrada</th>
                  <th>Saída</th>
                  <th>Horas</th>
                  <th>Observação</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="freq in relatorioMensal.frequencias" :key="freq.id">
                  <td>{{ formatarData(freq.data) }}</td>
                  <td>
                    <span :class="['badge', getBadgeClass(freq.status)]">
                      {{ getStatusText(freq.status) }}
                    </span>
                  </td>
                  <td>{{ formatarHora(freq.horaEntrada) }}</td>
                  <td>{{ formatarHora(freq.horaSaida) }}</td>
                  <td>{{ formatarHoras(freq.horasTrabalhadas) }}</td>
                  <td class="text-sm">{{ freq.observacao || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="relatorioPeriodo.length > 0 && tipoRelatorio === 'periodo'" class="relatorio-periodo card">
      <div class="card-header">
        <h2 class="card-title">Relatório por Período</h2>
        <div class="card-info">
          {{ getNomeFuncionario(filtros.funcionarioId) }} - 
          {{ formatarData(filtros.dataInicio) }} a {{ formatarData(filtros.dataFim) }}
        </div>
      </div>
      
      <div class="card-body">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Status</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Horas</th>
                <th>Observação</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="freq in relatorioPeriodo" :key="freq.id">
                <td>{{ formatarData(freq.data) }}</td>
                <td>
                  <span :class="['badge', getBadgeClass(freq.status)]">
                    {{ getStatusText(freq.status) }}
                  </span>
                </td>
                <td>{{ formatarHora(freq.horaEntrada) }}</td>
                <td>{{ formatarHora(freq.horaSaida) }}</td>
                <td>{{ formatarHoras(freq.horasTrabalhadas) }}</td>
                <td class="text-sm">{{ freq.observacao || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="relatorioDepartamento.length > 0 && tipoRelatorio === 'departamento'" class="relatorio-departamento card">
      <div class="card-header">
        <h2 class="card-title">Relatório por Departamento</h2>
        <div class="card-info">
          {{ filtros.departamento }} - 
          {{ formatarData(filtros.dataInicio) }} a {{ formatarData(filtros.dataFim) }}
        </div>
      </div>
      
      <div class="card-body">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Funcionário</th>
                <th>Status</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Horas</th>
                <th>Observação</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="freq in relatorioDepartamento" :key="freq.id">
                <td>{{ formatarData(freq.data) }}</td>
                <td>{{ getNomeFuncionario(freq.funcionarioId) }}</td>
                <td>
                  <span :class="['badge', getBadgeClass(freq.status)]">
                    {{ getStatusText(freq.status) }}
                  </span>
                </td>
                <td>{{ formatarHora(freq.horaEntrada) }}</td>
                <td>{{ formatarHora(freq.horaSaida) }}</td>
                <td>{{ formatarHoras(freq.horasTrabalhadas) }}</td>
                <td class="text-sm">{{ freq.observacao || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="estatisticas && tipoRelatorio === 'estatisticas'" class="estatisticas card">
      <div class="card-header">
        <h2 class="card-title">Estatísticas do Funcionário</h2>
        <div class="card-info">
          {{ getNomeFuncionario(filtros.funcionarioId) }} - 
          {{ formatarData(filtros.dataInicio) }} a {{ formatarData(filtros.dataFim) }}
        </div>
      </div>
      
      <div class="card-body">
        <div class="estatisticas-grid">
          <div class="stat-item">
            <div class="stat-valor text-success">{{ estatisticas.totalPresencas }}</div>
            <div class="stat-label">Total de Presenças</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-valor text-danger">{{ estatisticas.totalFaltas }}</div>
            <div class="stat-label">Total de Faltas</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-valor text-primary">{{ estatisticas.totalHorasTrabalhadas?.toFixed(1) || 0 }}h</div>
            <div class="stat-label">Horas Trabalhadas</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-valor text-warning">{{ estatisticas.totalHorasExtras?.toFixed(1) || 0 }}h</div>
            <div class="stat-label">Horas Extras</div>
          </div>
          
          <div class="stat-item">
            <div class="stat-valor text-info">{{ estatisticas.mediaHorasPorDia?.toFixed(1) || 0 }}h</div>
            <div class="stat-label">Média Horas/Dia</div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && !temDados" class="empty-state card p-6">
      <DocumentChartBarIcon class="empty-icon" />
      <h3>Nenhum relatório gerado</h3>
      <p>Configure os filtros e clique em "Gerar Relatório" para visualizar os dados.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { DocumentChartBarIcon } from '@heroicons/vue/24/outline'
import { funcionarioService, frequenciaService, utils } from '../services/api'
import { useAlert } from '../composables/useAlert'
import { format } from 'date-fns'

const loading = ref(false)
const tipoRelatorio = ref('mensal')
const funcionarios = ref([])
const relatorioMensal = ref(null)
const relatorioPeriodo = ref([])
const relatorioDepartamento = ref([])
const estatisticas = ref(null)

const { showError, showWarning } = useAlert()

const filtros = ref({
  funcionarioId: '',
  mes: new Date().getMonth() + 1,
  ano: new Date().getFullYear(),
  dataInicio: '',
  dataFim: '',
  departamento: ''
})

const meses = {
  1: 'Janeiro', 2: 'Fevereiro', 3: 'Março', 4: 'Abril',
  5: 'Maio', 6: 'Junho', 7: 'Julho', 8: 'Agosto',
  9: 'Setembro', 10: 'Outubro', 11: 'Novembro', 12: 'Dezembro'
}

const anos = computed(() => {
  const anoAtual = new Date().getFullYear()
  return Array.from({ length: 5 }, (_, i) => anoAtual - i)
})

const departamentos = computed(() => {
  const deps = [...new Set(funcionarios.value.map(f => f.departamento).filter(Boolean))]
  return deps.sort()
})

const temDados = computed(() => {
  return relatorioMensal.value || 
         relatorioPeriodo.value.length > 0 || 
         relatorioDepartamento.value.length > 0 || 
         estatisticas.value
})

const carregarFuncionarios = async () => {
  try {
    const response = await funcionarioService.listar()
    funcionarios.value = response.data
  } catch (error) {
    console.error('Erro ao carregar funcionários:', error)
    showError('Erro ao carregar funcionários')
  }
}

const resetarFiltros = () => {
  relatorioMensal.value = null
  relatorioPeriodo.value = []
  relatorioDepartamento.value = []
  estatisticas.value = null
}

const gerarRelatorio = async () => {
  if (!validarFiltros()) return
  
  loading.value = true
  resetarFiltros()
  
  try {
    switch (tipoRelatorio.value) {
      case 'mensal':
        await gerarRelatorioMensal()
        break
      case 'periodo':
        await gerarRelatorioPeriodo()
        break
      case 'departamento':
        await gerarRelatorioDepartamento()
        break
      case 'estatisticas':
        await gerarEstatisticas()
        break
    }
  } catch (error) {
    console.error('Erro ao gerar relatório:', error)
    showError('Erro ao gerar relatório: ' + (error.response?.data || error.message))
  } finally {
    loading.value = false
  }
}

const validarFiltros = () => {
  switch (tipoRelatorio.value) {
    case 'mensal':
      if (!filtros.value.funcionarioId) {
        showWarning('Selecione um funcionário')
        return false
      }
      break
    case 'periodo':
    case 'estatisticas':
      if (!filtros.value.funcionarioId || !filtros.value.dataInicio || !filtros.value.dataFim) {
        showWarning('Preencha todos os campos obrigatórios')
        return false
      }
      break
    case 'departamento':
      if (!filtros.value.departamento || !filtros.value.dataInicio || !filtros.value.dataFim) {
        showWarning('Preencha todos os campos obrigatórios')
        return false
      }
      break
  }
  return true
}

const gerarRelatorioMensal = async () => {
  const response = await frequenciaService.relatorioMensal(
    filtros.value.funcionarioId,
    filtros.value.mes,
    filtros.value.ano
  )
  relatorioMensal.value = response.data
}

const gerarRelatorioPeriodo = async () => {
  const response = await frequenciaService.buscarPorPeriodo(
    filtros.value.funcionarioId,
    filtros.value.dataInicio,
    filtros.value.dataFim
  )
  relatorioPeriodo.value = response.data
}

const gerarRelatorioDepartamento = async () => {
  const response = await frequenciaService.relatorioDepartamento(
    filtros.value.departamento,
    filtros.value.dataInicio,
    filtros.value.dataFim
  )
  relatorioDepartamento.value = response.data
}

const gerarEstatisticas = async () => {
  const response = await frequenciaService.estatisticas(
    filtros.value.funcionarioId,
    filtros.value.dataInicio,
    filtros.value.dataFim
  )
  estatisticas.value = response.data
}

const getNomeFuncionario = (funcionarioId) => {
  const funcionario = funcionarios.value.find(f => f.id == funcionarioId)
  return funcionario ? funcionario.nome : 'N/A'
}

const formatarData = (data) => {
  return utils.formatarDataExibicao(data)
}

const formatarHora = (hora) => {
  return utils.formatarHora(hora) || '-'
}

const formatarHoras = (horas) => {
  if (!horas) return '-'
  return `${horas.toFixed(1)}h`
}

const getBadgeClass = (status) => {
  return utils.getBadgeStatus(status).class
}

const getStatusText = (status) => {
  return utils.getBadgeStatus(status).text
}

onMounted(() => {
  carregarFuncionarios()
})
</script>

<style scoped>
.page-header {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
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

.card-info {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.resumo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.resumo-card {
  text-align: center;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: var(--background-color);
}

.resumo-valor {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.resumo-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.estatisticas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-item {
  text-align: center;
  padding: 2rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: var(--background-color);
}

.stat-valor {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.table-container {
  overflow-x: auto;
}

.empty-state {
  text-align: center;
  color: var(--text-secondary);
}

.empty-icon {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  color: var(--text-secondary);
}

.empty-state h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
}

.empty-state p {
  margin: 0;
}

@media (max-width: 768px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .resumo-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .estatisticas-grid {
    grid-template-columns: 1fr;
  }
}
</style>
