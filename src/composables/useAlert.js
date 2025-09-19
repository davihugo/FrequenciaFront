import { ref, reactive } from 'vue'

const alerts = ref([])
let alertId = 0

export function useAlert() {
  const showAlert = (options) => {
    const id = ++alertId
    const alert = {
      id,
      type: options.type || 'info',
      title: options.title || '',
      message: options.message || '',
      duration: options.duration !== undefined ? options.duration : 5000,
      persistent: options.persistent || false
    }
    
    alerts.value.push(alert)
    
    if (!alert.persistent && alert.duration > 0) {
      setTimeout(() => {
        removeAlert(id)
      }, alert.duration)
    }
    
    return id
  }
  
  const removeAlert = (id) => {
    const index = alerts.value.findIndex(alert => alert.id === id)
    if (index > -1) {
      alerts.value.splice(index, 1)
    }
  }
  
  const clearAllAlerts = () => {
    alerts.value = []
  }
  
  const showSuccess = (message, title = 'Sucesso!', options = {}) => {
    return showAlert({
      type: 'success',
      title,
      message,
      ...options
    })
  }
  
  const showError = (message, title = 'Erro!', options = {}) => {
    return showAlert({
      type: 'error',
      title,
      message,
      duration: 7000,
      ...options
    })
  }
  
  const showWarning = (message, title = 'Atenção!', options = {}) => {
    return showAlert({
      type: 'warning',
      title,
      message,
      ...options
    })
  }
  
  const showInfo = (message, title = 'Informação', options = {}) => {
    return showAlert({
      type: 'info',
      title,
      message,
      ...options
    })
  }
  
  return {
    alerts,
    showAlert,
    removeAlert,
    clearAllAlerts,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}
