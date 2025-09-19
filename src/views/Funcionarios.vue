<template>
  <div class="funcionarios">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Funcionários</h1>
        <div class="header-actions">
          <button @click="abrirModalFuncionario()" class="btn btn-primary">
            <PlusIcon class="btn-icon" />
            Novo Funcionário
          </button>
        </div>
      </div>
    </div>

    <div class="filters card p-4 mb-6">
      <div class="filters-grid">
        <div class="form-group">
          <label class="form-label">Buscar por nome</label>
          <input 
            v-model="filtros.nome" 
            type="text" 
            class="form-input"
            placeholder="Digite o nome do funcionário"
            @input="buscarFuncionarios"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">Departamento</label>
          <select v-model="filtros.departamento" class="form-select" @change="buscarFuncionarios">
            <option value="">Todos os departamentos</option>
            <option v-for="dept in departamentos" :key="dept" :value="dept">{{ dept }}</option>
          </select>
        </div>
        
        <div class="form-group">
          <label class="form-label">Cargo</label>
          <select v-model="filtros.cargo" class="form-select" @change="buscarFuncionarios">
            <option value="">Todos os cargos</option>
            <option v-for="cargo in cargos" :key="cargo" :value="cargo">{{ cargo }}</option>
          </select>
        </div>
        
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="filtros.ativo" class="form-select" @change="buscarFuncionarios">
            <option value="">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </div>
      </div>
    </div>

    <div class="funcionarios-list card">
      <div class="card-header">
        <h2 class="card-title">Lista de Funcionários</h2>
        <div class="card-info">
          {{ funcionarios.length }} funcionário(s) encontrado(s)
        </div>
      </div>
      
      <div class="card-body">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Carregando funcionários...</p>
        </div>
        
        <div v-else-if="funcionarios.length === 0" class="empty-state">
          <UsersIcon class="empty-icon" />
          <p>Nenhum funcionário encontrado</p>
        </div>
        
        <div v-else class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Matrícula</th>
                <th>Cargo</th>
                <th>Departamento</th>
                <th>Data Admissão</th>
                <th>Email</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="funcionario in funcionarios" :key="funcionario.id">
                <td class="font-medium">{{ funcionario.nome }}</td>
                <td>{{ funcionario.matricula }}</td>
                <td>{{ funcionario.cargo }}</td>
                <td>{{ funcionario.departamento }}</td>
                <td class="text-sm">{{ formatarDataAdmissao(funcionario.dataAdmissao) }}</td>
                <td class="text-sm">{{ funcionario.email || '-' }}</td>
                <td>
                  <span :class="['badge', funcionario.ativo ? 'badge-success' : 'badge-danger']">
                    {{ funcionario.ativo ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button 
                      @click="abrirModalFuncionario(funcionario)" 
                      class="btn-icon-sm"
                      title="Editar"
                    >
                      <PencilIcon />
                    </button>
                    
                    <button 
                      v-if="funcionario.ativo"
                      @click="desativarFuncionario(funcionario)" 
                      class="btn-icon-sm danger"
                      title="Desativar"
                    >
                      <XMarkIcon />
                    </button>
                    
                    <button 
                      v-else
                      @click="reativarFuncionario(funcionario)" 
                      class="btn-icon-sm success"
                      title="Reativar"
                    >
                      <CheckIcon />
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
            {{ funcionarioEdicao.id ? 'Editar Funcionário' : 'Novo Funcionário' }}
          </h3>
          <button @click="fecharModal" class="btn-close">
            <XMarkIcon />
          </button>
        </div>
        
        <form @submit.prevent="salvarFuncionario" class="modal-body">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Nome *</label>
              <input 
                v-model="funcionarioEdicao.nome" 
                type="text" 
                class="form-input"
                required
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Matrícula *</label>
              <input 
                v-model="funcionarioEdicao.matricula" 
                type="text" 
                class="form-input"
                required
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Cargo</label>
              <input 
                v-model="funcionarioEdicao.cargo" 
                type="text" 
                class="form-input"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Departamento</label>
              <input 
                v-model="funcionarioEdicao.departamento" 
                type="text" 
                class="form-input"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">Data de Admissão</label>
              <input 
                v-model="funcionarioEdicao.dataAdmissao" 
                type="date" 
                class="form-input"
              />
            </div>
            
            <div class="form-group form-group-full">
              <label class="form-label">Email</label>
              <input 
                v-model="funcionarioEdicao.email" 
                type="email" 
                class="form-input"
              />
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
import { ref, onMounted, computed } from 'vue'
import {
  PlusIcon,
  UsersIcon,
  PencilIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/vue/24/outline'
import { funcionarioService } from '../services/api'
import { useAlert } from '../composables/useAlert'

const loading = ref(false)
const salvando = ref(false)
const showModal = ref(false)
const funcionarios = ref([])
const funcionarioEdicao = ref({})

const { showSuccess, showError, showWarning } = useAlert()

const filtros = ref({
  nome: '',
  departamento: '',
  cargo: '',
  ativo: ''
})

const departamentos = computed(() => {
  const deps = [...new Set(funcionarios.value.map(f => f.departamento).filter(Boolean))]
  return deps.sort()
})

const cargos = computed(() => {
  const cargosUnicos = [...new Set(funcionarios.value.map(f => f.cargo).filter(Boolean))]
  return cargosUnicos.sort()
})

const carregarFuncionarios = async () => {
  loading.value = true
  try {
    const response = await funcionarioService.listarTodos()
    funcionarios.value = response.data
  } catch (error) {
    console.error('Erro ao carregar funcionários:', error)
    showError('Não foi possível carregar a lista de funcionários')
  } finally {
    loading.value = false
  }
}

const buscarFuncionarios = async () => {
  if (!filtros.value.nome && !filtros.value.departamento && !filtros.value.cargo) {
    await carregarFuncionarios()
    return
  }
  
  loading.value = true
  try {
    const params = {}
    if (filtros.value.nome) params.nome = filtros.value.nome
    if (filtros.value.departamento) params.departamento = filtros.value.departamento
    if (filtros.value.cargo) params.cargo = filtros.value.cargo
    
    const response = await funcionarioService.buscar(params)
    let resultado = response.data
    
    if (filtros.value.ativo !== '') {
      const ativo = filtros.value.ativo === 'true'
      resultado = resultado.filter(f => f.ativo === ativo)
    }
    
    funcionarios.value = resultado
  } catch (error) {
    console.error('Erro ao buscar funcionários:', error)
  } finally {
    loading.value = false
  }
}

const abrirModalFuncionario = (funcionario = null) => {
  if (funcionario) {
    funcionarioEdicao.value = { ...funcionario }
  } else {
    funcionarioEdicao.value = {
      nome: '',
      matricula: '',
      cargo: '',
      departamento: '',
      dataAdmissao: '',
      email: '',
      ativo: true
    }
  }
  showModal.value = true
}

const fecharModal = () => {
  showModal.value = false
  funcionarioEdicao.value = {}
}

const salvarFuncionario = async () => {
  salvando.value = true
  try {
    if (funcionarioEdicao.value.id) {
      await funcionarioService.atualizar(funcionarioEdicao.value.id, funcionarioEdicao.value)
    } else {
      await funcionarioService.criar(funcionarioEdicao.value)
    }
    
    await carregarFuncionarios()
    fecharModal()
    showSuccess('Funcionário salvo com sucesso!')
  } catch (error) {
    console.error('Erro ao salvar funcionário:', error)
    showError('Erro ao salvar funcionário: ' + (error.response?.data || error.message))
  } finally {
    salvando.value = false
  }
}

const desativarFuncionario = async (funcionario) => {
  if (!confirm(`Deseja desativar o funcionário ${funcionario.nome}?`)) return
  
  try {
    await funcionarioService.desativar(funcionario.id)
    await carregarFuncionarios()
    showSuccess('Funcionário desativado com sucesso!')
  } catch (error) {
    console.error('Erro ao desativar funcionário:', error)
    showError('Erro ao desativar funcionário')
  }
}

const reativarFuncionario = async (funcionario) => {
  if (!confirm(`Deseja reativar o funcionário ${funcionario.nome}?`)) return
  
  try {
    await funcionarioService.reativar(funcionario.id)
    await carregarFuncionarios()
    showSuccess('Funcionário reativado com sucesso!')
  } catch (error) {
    console.error('Erro ao reativar funcionário:', error)
    showError('Erro ao reativar funcionário')
  }
}

const formatarDataAdmissao = (data) => {
  if (!data) return '-'
  
  if (data.includes('/')) return data
  
  if (data.includes('-')) {
    const [ano, mes, dia] = data.split('-')
    return `${dia}/${mes}/${ano}`
  }
  
  return data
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
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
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

.btn-icon-sm.success:hover {
  background: var(--success-color);
  color: white;
  border-color: var(--success-color);
}

.btn-icon-sm svg {
  width: 1rem;
  height: 1rem;
}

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
  max-width: 600px;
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
