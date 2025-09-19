<template>
  <div class="exemplo-alertas">
    <h3>Exemplo de Alertas</h3>
    <div class="botoes-exemplo">
      <button @click="mostrarSucesso" class="btn btn-success">
        Sucesso
      </button>
      
      <button @click="mostrarErro" class="btn btn-danger">
        Erro
      </button>
      
      <button @click="mostrarAviso" class="btn btn-warning">
        Aviso
      </button>
      
      <button @click="mostrarInfo" class="btn btn-primary">
        Informação
      </button>
      
      <button @click="mostrarPersistente" class="btn btn-secondary">
        Persistente
      </button>
      
      <button @click="limparTodos" class="btn btn-outline">
        Limpar Todos
      </button>
    </div>
  </div>
</template>

<script setup>
import { useAlert } from '../composables/useAlert'

const { showSuccess, showError, showWarning, showInfo, showAlert, clearAllAlerts } = useAlert()

const mostrarSucesso = () => {
  showSuccess('Operação realizada com sucesso!', 'Parabéns!')
}

const mostrarErro = () => {
  showError('Algo deu errado. Tente novamente.', 'Ops!')
}

const mostrarAviso = () => {
  showWarning('Atenção: Esta ação não pode ser desfeita.', 'Cuidado!')
}

const mostrarInfo = () => {
  showInfo('Esta é uma informação importante para você.', 'Dica')
}

const mostrarPersistente = () => {
  showAlert({
    type: 'info',
    title: 'Alerta Persistente',
    message: 'Este alerta não desaparece automaticamente. Clique no X para fechar.',
    persistent: true
  })
}

const limparTodos = () => {
  clearAllAlerts()
}
</script>

<style scoped>
.exemplo-alertas {
  padding: 2rem;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  margin: 2rem 0;
}

.botoes-exemplo {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 1rem;
}

@media (max-width: 768px) {
  .botoes-exemplo {
    flex-direction: column;
  }
}
</style>
