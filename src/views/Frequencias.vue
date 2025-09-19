<template>
  <div class="frequencias">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Frequências</h1>
        <div class="header-actions">
          <button @click="abrirModalFrequencia()" class="btn btn-primary">
            <PlusIcon class="btn-icon" />
            Nova Frequência
          </button>
        </div>
      </div>
    </div>

    <div class="filters card p-4 mb-6">
      <div class="filters-grid">
        <div class="form-group">
          <label class="form-label">Funcionário</label>
          <select v-model="filtros.funcionarioId" class="form-select" @change="buscarFrequencias">
            <option value="">Todos os funcionários</option>
            <option v-for="func in funcionarios" :key="func.id" :value="func.id">
              {{ func.nome }}
            </option>
          </select>
        </div>
        
        <div class="form-group">
          <label class="form-label">Data Início</label>
          <input 
            v-model="filtros.dataInicio" 
            type="date" 
            class="form-input"
            @change="buscarFrequencias"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">Data Fim</label>
          <input 
            v-model="filtros.dataFim" 
            type="date" 
            class="form-input"
            @change="buscarFrequencias"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="filtros.status" class="form-select" @change="buscarFrequencias">
            <option value="">Todos os status</option>
            <option value="P">Presente</option>
            <option value="F">Faltou</option>
            <option value="A">Atestado</option>
            <option value="L">Licença</option>
            <option value="FJ">Falta Justificada</option>
          </select>
        </div>
      </div>
      
      <div class="filter-actions">
        <button @click="limparFiltros" class="btn btn-outline">
          <XMarkIcon class="btn-icon" />
          Limpar Filtros
        </button>
        <button @click="buscarFrequencias" class="btn btn-secondary">
          <MagnifyingGlassIcon class="btn-icon" />
          Buscar
        </button>
      </div>
    </div>

    <div class="frequencias-list card">
      <div class="card-header">
        <h2 class="card-title">Registros de Frequência</h2>
        <div class="card-info">
          {{ frequencias.length }} registro(s) encontrado(s)
        </div>
      </div>
      
      <div class="card-body">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Carregando frequências...</p>
        </div>
        
        <div v-else-if="frequencias.length === 0" class="empty-state">
          <CalendarDaysIcon class="empty-icon" />
          <p>Nenhum registro de frequência encontrado</p>
        </div>
        
        <div v-else class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Funcionário</th>
                <th>Status</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Almoço</th>
                <th>Horas</th>
                <th>Observação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="freq in frequencias" :key="freq.id">
                <td class="font-medium">{{ formatarData(freq.data) }}</td>
                <td>{{ getNomeFuncionario(freq.funcionarioId) }}</td>
                <td>
                  <span :class="['badge', getBadgeClass(freq.status)]">
                    {{ getStatusText(freq.status) }}
                  </span>
                </td>
                <td>{{ formatarHora(freq.horaEntrada) }}</td>
                <td>{{ formatarHora(freq.horaSaida) }}</td>
                <td class="text-sm">
                  {{ formatarHoraAlmoco(freq.horaAlmocoSaida, freq.horaAlmocoRetorno) }}
                </td>
                <td>{{ formatarHoras(freq.horasTrabalhadas) }}</td>
                <td class="text-sm text-secondary">{{ freq.observacao || '-' }}</td>
                <td>
                  <div class="action-buttons">
                    <button 
                      @click="abrirModalFrequencia(freq)" 
                      class="btn-icon-sm"
                      title="Editar"
                    >
                      <PencilIcon />
                    </button>
                    
                    <button 
                      @click="excluirFrequencia(freq)" 
                      class="btn-icon-sm danger"
                      title="Excluir"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click="fecharModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">
            {{ frequenciaEdicao.id ? 'Editar Frequência' : 'Nova Frequência' }}
          </h3>
          <button @click="fecharModal" class="btn-close">
            <XMarkIcon />
          </button>
        </div>
        
        <form @submit.prevent="salvarFrequencia" class="modal-body">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Funcionário *</label>
              <select 
                v-model="frequenciaEdicao.funcionarioId" 
                class="form-select"
                required
                :disabled="!!frequenciaEdicao.id"
              >
                <option value="">Selecione um funcionário</option>
                <option v-for="func in funcionarios" :key="func.id" :value="func.id">
                  {{ func.nome }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Data *</label>
              <input 
                v-model="frequenciaEdicao.data" 
                type="date" 
                class="form-input"
                required
                :disabled="!!frequenciaEdicao.id"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Status *</label>
              <select v-model="frequenciaEdicao.status" class="form-select" required>
                <option value="">Selecione o status</option>
                <option value="P">Presente</option>
                <option value="F">Faltou</option>
                <option value="A">Atestado</option>
                <option value="L">Licença</option>
                <option value="FJ">Falta Justificada</option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Hora Entrada</label>
              <input 
                v-model="frequenciaEdicao.horaEntrada" 
                type="time" 
                class="form-input"
                :disabled="frequenciaEdicao.status !== 'P'"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Hora Saída</label>
              <input 
                v-model="frequenciaEdicao.horaSaida" 
                type="time" 
                class="form-input"
                :disabled="frequenciaEdicao.status !== 'P'"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Saída Almoço</label>
              <input 
                v-model="frequenciaEdicao.horaAlmocoSaida" 
                type="time" 
                class="form-input"
                :disabled="frequenciaEdicao.status !== 'P'"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Retorno Almoço</label>
              <input 
                v-model="frequenciaEdicao.horaAlmocoRetorno" 
                type="time" 
                class="form-input"
                :disabled="frequenciaEdicao.status !== 'P'"
              />
            </div>
            
            <div class="form-group form-group-full">
              <label class="form-label">Observação</label>
              <textarea 
                v-model="frequenciaEdicao.observacao" 
                class="form-input"
                rows="3"
                placeholder="Observações sobre a frequência..."
              ></textarea>
            </div>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="fecharModal" class="btn btn-outline">
              Cancelar
            </button>
            <button type="submit" class="btn btn-primary" :disabled="salvando">
              {{ salvando ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  PlusIcon,
  CalendarDaysIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  MagnifyingGlassIcon
} from '@heroicons/vue/24/outline'
import { funcionarioService, frequenciaService, utils } from '../services/api'
import { useAlert } from '../composables/useAlert'
import { format } from 'date-fns'

const loading = ref(false)
const salvando = ref(false)
const showModal = ref(false)
const funcionarios = ref([])
const frequencias = ref([])
const frequenciaEdicao = ref({})

const { showSuccess, showError, showWarning } = useAlert()

const filtros = ref({
  funcionarioId: '',
  dataInicio: '',
  dataFim: '',
  status: ''
})

const carregarFuncionarios = async () => {
  try {
    const response = await funcionarioService.listar()
    funcionarios.value = response.data
  } catch (error) {
    console.error('Erro ao carregar funcionários:', error)
  }
}

const carregarFrequencias = async () => {
  loading.value = true
  try {
    if (!filtros.value.funcionarioId && !filtros.value.dataInicio && !filtros.value.dataFim) {
      const hoje = format(new Date(), 'yyyy-MM-dd')
      const response = await frequenciaService.buscarPorData(hoje)
      frequencias.value = response.data
    } else {
      await buscarFrequencias()
    }
  } catch (error) {
    console.error('Erro ao carregar frequências:', error)
    frequencias.value = []
  } finally {
    loading.value = false
  }
}

const buscarFrequencias = async () => {
  loading.value = true
  try {
    let resultado = []
    
    if (filtros.value.funcionarioId && filtros.value.dataInicio && filtros.value.dataFim) {
      const response = await frequenciaService.buscarPorPeriodo(
        filtros.value.funcionarioId,
        filtros.value.dataInicio,
        filtros.value.dataFim
      )
      resultado = response.data
    } else if (filtros.value.dataInicio) {
      const response = await frequenciaService.buscarPorData(filtros.value.dataInicio)
      resultado = response.data
    } else {
      const hoje = format(new Date(), 'yyyy-MM-dd')
      const response = await frequenciaService.buscarPorData(hoje)
      resultado = response.data
    }
    
    if (filtros.value.status) {
      resultado = resultado.filter(f => f.status === filtros.value.status)
    }
    
    if (filtros.value.funcionarioId && !filtros.value.dataInicio) {
      resultado = resultado.filter(f => f.funcionarioId == filtros.value.funcionarioId)
    }
    
    frequencias.value = resultado
  } catch (error) {
    console.error('Erro ao buscar frequências:', error)
    frequencias.value = []
  } finally {
    loading.value = false
  }
}

const limparFiltros = () => {
  filtros.value = {
    funcionarioId: '',
    dataInicio: '',
    dataFim: '',
    status: ''
  }
  carregarFrequencias()
}

const abrirModalFrequencia = (frequencia = null) => {
  if (frequencia) {
    frequenciaEdicao.value = { ...frequencia }
  } else {
    frequenciaEdicao.value = {
      funcionarioId: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      status: '',
      horaEntrada: '',
      horaSaida: '',
      horaAlmocoSaida: '',
      horaAlmocoRetorno: '',
      observacao: ''
    }
  }
  showModal.value = true
}

const fecharModal = () => {
  showModal.value = false
  frequenciaEdicao.value = {}
}

const salvarFrequencia = async () => {
  salvando.value = true
  try {
    if (frequenciaEdicao.value.id) {
      await frequenciaService.atualizar(frequenciaEdicao.value.id, frequenciaEdicao.value)
    } else {
      await frequenciaService.registrar(frequenciaEdicao.value)
    }
    
    await buscarFrequencias()
    fecharModal()
    showSuccess('Frequência salva com sucesso!')
  } catch (error) {
    console.error('Erro ao salvar frequência:', error)
    showError('Erro ao salvar frequência: ' + (error.response?.data || error.message))
  } finally {
    salvando.value = false
  }
}

const excluirFrequencia = async (frequencia) => {
  if (!confirm(`Deseja excluir o registro de frequência de ${getNomeFuncionario(frequencia.funcionarioId)} do dia ${formatarData(frequencia.data)}?`)) return
  
  try {
    await frequenciaService.deletar(frequencia.id)
    await buscarFrequencias()
    showSuccess('Frequência excluída com sucesso!')
  } catch (error) {
    console.error('Erro ao excluir frequência:', error)
    showError('Erro ao excluir frequência')
  }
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

const formatarHoraAlmoco = (saida, retorno) => {
  if (!saida || !retorno) return '-'
  return `${utils.formatarHora(saida)} - ${utils.formatarHora(retorno)}`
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

onMounted(async () => {
  await Promise.all([
    carregarFuncionarios(),
    carregarFrequencias()
  ])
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.filter-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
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

.table-container {
  overflow-x: auto;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-icon-sm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: white;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.btn-icon-sm:hover {
  background: var(--background-color);
  color: var(--text-primary);
}

.btn-icon-sm.danger:hover {
  background: var(--danger-color);
  color: white;
  border-color: var(--danger-color);
}

.btn-icon-sm svg {
  width: 1rem;
  height: 1rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-lg);
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.btn-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: none;
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--border-radius);
  transition: all 0.2s;
}

.btn-close:hover {
  background: var(--background-color);
  color: var(--text-primary);
}

.btn-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-body {
  padding: 1.5rem;
  max-height: 60vh;
  overflow-y: auto;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.form-group-full {
  grid-column: 1 / -1;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-actions {
    justify-content: stretch;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .modal {
    width: 95%;
    margin: 1rem;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>
