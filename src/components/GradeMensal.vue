<template>
  <div class="grade-mensal">
    <div class="controls-section">
      <div class="selectors">
        <div class="selector-group">
          <label class="selector-label">Mês</label>
          <select v-model="mesSelecionado" @change="carregarGrade" class="selector-input">
            <option v-for="mes in meses" :key="mes.valor" :value="mes.valor">
              {{ mes.nome }}
            </option>
          </select>
        </div>
        
        <div class="selector-group">
          <label class="selector-label">Ano</label>
          <select v-model="anoSelecionado" @change="carregarGrade" class="selector-input">
            <option v-for="ano in anos" :key="ano" :value="ano">
              {{ ano }}
            </option>
          </select>
        </div>
        
        <div class="action-buttons">
          <div class="bulk-actions">
            <select v-model="statusParaTodos" class="bulk-select">
              <option value="">Selecione status</option>
              <option value="P">Presente (P)</option>
              <option value="F">Falta (F)</option>
              <option value="A">Atestado (A)</option>
              <option value="L">Licença (L)</option>
              <option value="FJ">Falta Justificada (FJ)</option>
            </select>
            <button 
              @click="preencherParaTodos" 
              class="bulk-btn"
              :disabled="!statusParaTodos || !gradeMensal"
            >
              Preencher Todos
            </button>
          </div>
          
          <button 
            @click="salvarAlteracoes" 
            class="save-btn" 
            :disabled="salvando || !temAlteracoes"
            :class="{ 'has-changes': temAlteracoes }"
          >
            <span v-if="salvando" class="loading-spinner"></span>
            {{ salvando ? 'Salvando...' : temAlteracoes ? `Salvar ${alteracoes.size} Alterações` : 'Nenhuma Alteração' }}
          </button>
        </div>
      </div>
    </div>

    <div class="grade-card" v-if="gradeMensal">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Carregando grade...</p>
      </div>
      
      <div v-else class="grade-container">
        <div class="grade-scroll">
        <table class="grade-table">
          <thead>
            <tr>
              <th class="funcionario-col">Funcionário</th>
              <th 
                v-for="dia in gradeMensal.diasDoMes" 
                :key="dia" 
                class="dia-col"
                :class="{ 'fim-semana': isFimDeSemana(dia) }"
              >
                {{ formatarDiaHeader(dia) }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="funcionario in gradeMensal.funcionarios" :key="funcionario.id">
              <td class="funcionario-nome">
                {{ funcionario.nome }}
              </td>
              <td 
                v-for="dia in gradeMensal.diasDoMes" 
                :key="`${funcionario.id}-${dia}`"
                class="dia-cell"
                :class="{ 'fim-semana': isFimDeSemana(dia) }"
              >
                <select 
                  v-model="gradeValues[`${funcionario.id}-${dia}`]"
                  @change="marcarAlteracao(funcionario.id, dia, gradeValues[`${funcionario.id}-${dia}`])"
                  class="status-select"
                  :class="getStatusClass(gradeValues[`${funcionario.id}-${dia}`])"
                >
                  <option value="">-</option>
                  <option value="P">P</option>
                  <option value="F">F</option>
                  <option value="A">A</option>
                  <option value="L">L</option>
                  <option value="FJ">FJ</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <div class="legenda">
      <div class="legenda-item">
        <span class="badge badge-success">P</span> Presente
      </div>
      <div class="legenda-item">
        <span class="badge badge-danger">F</span> Falta
      </div>
      <div class="legenda-item">
        <span class="badge badge-warning">A</span> Atestado
      </div>
      <div class="legenda-item">
        <span class="badge badge-info">L</span> Licença
      </div>
      <div class="legenda-item">
        <span class="badge badge-secondary">FJ</span> Falta Justificada
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { frequenciaServidorService } from '../services/api'
import { useAlert } from '../composables/useAlert'

const loading = ref(false)
const salvando = ref(false)
const gradeMensal = ref(null)
const alteracoes = ref(new Map())
const gradeValues = ref({})
const statusParaTodos = ref('')

const { showSuccess, showError, showWarning } = useAlert()

const hoje = new Date()
const mesSelecionado = ref(hoje.getMonth() + 1)
const anoSelecionado = ref(hoje.getFullYear())

const meses = [
  { valor: 1, nome: 'Janeiro' },
  { valor: 2, nome: 'Fevereiro' },
  { valor: 3, nome: 'Março' },
  { valor: 4, nome: 'Abril' },
  { valor: 5, nome: 'Maio' },
  { valor: 6, nome: 'Junho' },
  { valor: 7, nome: 'Julho' },
  { valor: 8, nome: 'Agosto' },
  { valor: 9, nome: 'Setembro' },
  { valor: 10, nome: 'Outubro' },
  { valor: 11, nome: 'Novembro' },
  { valor: 12, nome: 'Dezembro' }
]

const anos = computed(() => {
  const anoAtual = new Date().getFullYear()
  const anos = []
  for (let i = anoAtual - 5; i <= anoAtual + 2; i++) {
    anos.push(i)
  }
  return anos
})

const temAlteracoes = computed(() => alteracoes.value.size > 0)

const carregarGrade = async () => {
  loading.value = true
  try {
    const response = await frequenciaServidorService.buscarGradeMensal(mesSelecionado.value, anoSelecionado.value)
    gradeMensal.value = response.data
    alteracoes.value.clear()
    
    gradeValues.value = {}
    if (gradeMensal.value) {
      gradeMensal.value.funcionarios.forEach(funcionario => {
        gradeMensal.value.diasDoMes.forEach(dia => {
          const chave = `${funcionario.id}-${dia}`
          const diaStr = typeof dia === 'string' ? dia : dia
          
          if (gradeMensal.value.frequencias[funcionario.id] && 
              gradeMensal.value.frequencias[funcionario.id][diaStr]) {
            gradeValues.value[chave] = gradeMensal.value.frequencias[funcionario.id][diaStr].status
          } else {
            gradeValues.value[chave] = ''
          }
        })
      })
    }
  } catch (error) {
    console.error('Erro ao carregar grade:', error)
    showError('Erro ao carregar grade mensal')
  } finally {
    loading.value = false
  }
}

const marcarAlteracao = (funcionarioId, dia, novoStatus) => {
  const diaStr = typeof dia === 'string' ? dia : dia
  const chaveAlteracao = `${funcionarioId}-${diaStr}`
  
  const valorOriginal = gradeMensal.value?.frequencias[funcionarioId]?.[diaStr]?.status || ''
  
  if (novoStatus === valorOriginal) {
    alteracoes.value.delete(chaveAlteracao)
  } else {
    alteracoes.value.set(chaveAlteracao, {
      funcionarioId: funcionarioId,
      data: diaStr,
      status: novoStatus
    })
  }
}

const preencherParaTodos = () => {
  if (!statusParaTodos.value || !gradeMensal.value) return
  
  const confirmacao = confirm(`Deseja preencher TODOS os funcionários com o status "${getStatusText(statusParaTodos.value)}" para o mês selecionado?`)
  
  if (!confirmacao) return
  
  let totalPreenchido = 0
  
  gradeMensal.value.funcionarios.forEach(funcionario => {
    gradeMensal.value.diasDoMes.forEach(dia => {
      const chave = `${funcionario.id}-${dia}`
      const valorAtual = gradeValues.value[chave] || ''
      
      if (valorAtual !== statusParaTodos.value) {
        gradeValues.value[chave] = statusParaTodos.value
        marcarAlteracao(funcionario.id, dia, statusParaTodos.value)
        totalPreenchido++
      }
    })
  })
  
  if (totalPreenchido > 0) {
    showSuccess(`${totalPreenchido} registros preenchidos com "${getStatusText(statusParaTodos.value)}"`)
  } else {
    showWarning('Todos os registros já possuem esse status')
  }
  
  statusParaTodos.value = ''
}

const salvarAlteracoes = async () => {
  if (alteracoes.value.size === 0) {
    showWarning('Nenhuma alteração para salvar')
    return
  }
  
  salvando.value = true
  try {
    const frequenciasParaSalvar = Array.from(alteracoes.value.values()).map(alteracao => ({
      funcionarioId: alteracao.funcionarioId,
      data: alteracao.data,
      status: alteracao.status
    }))
    
    await frequenciaServidorService.salvarLote(frequenciasParaSalvar)
    
    await carregarGrade()
    
    showSuccess(`${frequenciasParaSalvar.length} frequências salvas com sucesso!`)
  } catch (error) {
    console.error('Erro ao salvar alterações:', error)
    showError('Erro ao salvar alterações: ' + (error.response?.data || error.message))
  } finally {
    salvando.value = false
  }
}

const formatarDiaHeader = (dia) => {
  const data = new Date(dia + 'T00:00:00')
  const diaNum = data.getDate()
  const diaSemana = data.toLocaleDateString('pt-BR', { weekday: 'long' })
  return `${diaNum}\n${diaSemana}`
}

const isFimDeSemana = (dia) => {
  const data = new Date(dia + 'T00:00:00')
  const diaSemana = data.getDay()
  return diaSemana === 0 || diaSemana === 6
}

const getStatusClass = (status) => {
  const classes = {
    'P': 'status-presente',
    'F': 'status-falta',
    'A': 'status-atestado',
    'L': 'status-licenca',
    'FJ': 'status-falta-justificada'
  }
  return classes[status] || ''
}

const getStatusText = (status) => {
  const statusMap = {
    'P': 'Presente',
    'F': 'Falta',
    'A': 'Atestado',
    'L': 'Licença',
    'FJ': 'Falta Justificada'
  }
  return statusMap[status] || status
}

// Lifecycle
onMounted(() => {
  carregarGrade()
})
</script>

<style scoped>
.grade-mensal {
  max-width: 100%;
  overflow-x: hidden;
}

.controls-section {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border-color);
}

.selectors {
  display: flex;
  gap: 2rem;
  align-items: end;
  justify-content: center;
  flex-wrap: wrap;
}

.action-buttons {
  display: flex;
  gap: 2rem;
  align-items: end;
  flex-wrap: wrap;
}

.bulk-actions {
  display: flex;
  gap: 0.5rem;
  align-items: end;
}

.selector-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 140px;
}

.selector-label {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.selector-input {
  padding: 0.75rem 1rem;
  border: 2px solid var(--border-color);
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 500;
  background: white;
  transition: all 0.2s;
}

.selector-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.save-btn {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 200px;
  justify-content: center;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.save-btn:disabled {
  background: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

.save-btn.has-changes {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  transform: translateY(-1px);
}

.save-btn.has-changes:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.bulk-select {
  padding: 0.75rem 1rem;
  border: 2px solid var(--border-color);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  background: white;
  transition: all 0.2s;
  min-width: 180px;
}

.bulk-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.bulk-btn {
  padding: 0.75rem 1.5rem;
  border: 2px solid var(--primary-color);
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
  color: var(--primary-color);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.bulk-btn:hover:not(:disabled) {
  background: var(--primary-color);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.bulk-btn:disabled {
  background: #f3f4f6;
  color: #9ca3af;
  border-color: #d1d5db;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.loading-spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.grade-card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.grade-container {
  width: 100%;
  overflow: hidden;
}

.grade-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: visible;
  scrollbar-width: thin;
  scrollbar-color: var(--primary-color) transparent;
}

.grade-scroll::-webkit-scrollbar {
  height: 8px;
}

.grade-scroll::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.grade-scroll::-webkit-scrollbar-thumb {
  background: var(--primary-color);
  border-radius: 4px;
}

.grade-scroll::-webkit-scrollbar-thumb:hover {
  background: #2563eb;
}

.grade-table {
  width: 100%;
  min-width: fit-content;
  border-collapse: collapse;
  font-size: 0.75rem;
  table-layout: fixed;
}

.grade-table th,
.grade-table td {
  border: 1px solid var(--border-color);
  padding: 0.25rem;
  text-align: center;
  vertical-align: middle;
}

.funcionario-col {
  width: 160px;
  min-width: 160px;
  position: sticky;
  left: 0;
  background: var(--surface-color);
  z-index: 10;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
}

.funcionario-nome {
  width: 160px;
  min-width: 160px;
  position: sticky;
  left: 0;
  background: var(--surface-color);
  z-index: 5;
  font-weight: 500;
  text-align: left;
  padding: 0.5rem;
  font-size: 0.8rem;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
}

.dia-col {
  width: 35px;
  min-width: 35px;
  font-size: 0.65rem;
  white-space: pre-line;
  line-height: 1.2;
  text-align: center;
  padding: 0.25rem 0.125rem;
  font-weight: 600;
}

.dia-col.fim-semana {
  background: rgba(255, 193, 7, 0.15);
}

.dia-cell {
  width: 35px;
  min-width: 35px;
  padding: 0.125rem;
}

.dia-cell.fim-semana {
  background: rgba(255, 193, 7, 0.08);
}

.status-select {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 3px;
  padding: 0.125rem;
  font-size: 0.65rem;
  text-align: center;
  background: white;
  min-height: 24px;
}

.status-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

/* Classes de status */
.status-presente {
  background: rgba(34, 197, 94, 0.1);
  color: #059669;
}

.status-falta {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.status-atestado {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.status-licenca {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

.status-falta-justificada {
  background: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.legenda {
  display: flex;
  gap: 1.5rem;
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border-color);
  flex-wrap: wrap;
  justify-content: center;
}

.legenda-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.02);
  transition: all 0.2s;
}

.legenda-item:hover {
  background: rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .controls-section {
    padding: 1rem;
  }
  
  .selectors {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .selector-group {
    min-width: auto;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 1rem;
  }
  
  .bulk-actions {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .bulk-select {
    min-width: auto;
  }
  
  .bulk-btn,
  .save-btn {
    min-width: auto;
  }
  
  .funcionario-col,
  .funcionario-nome {
    width: 120px;
    min-width: 120px;
    font-size: 0.7rem;
  }
  
  .dia-col {
    width: 30px;
    min-width: 30px;
    font-size: 0.6rem;
    padding: 0.125rem;
  }
  
  .dia-cell {
    width: 30px;
    min-width: 30px;
  }
  
  .legenda {
    padding: 1rem;
    gap: 1rem;
  }
  
  .legenda-item {
    padding: 0.375rem 0.75rem;
    font-size: 0.8rem;
  }
}
</style>
