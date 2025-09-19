import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Erro na API:', error)
    return Promise.reject(error)
  }
)

export const funcionarioService = {
  listar: () => api.get('/funcionarios'),
  
  listarTodos: () => api.get('/funcionarios/todos'),
  
  buscarPorId: (id) => api.get(`/funcionarios/${id}`),
  
  buscarPorMatricula: (matricula) => api.get(`/funcionarios/matricula/${matricula}`),
  
  buscar: (params) => api.get('/funcionarios/buscar', { params }),
  
  criar: (funcionario) => api.post('/funcionarios', funcionario),
  
  atualizar: (id, funcionario) => api.put(`/funcionarios/${id}`, funcionario),
  
  desativar: (id) => api.patch(`/funcionarios/${id}/desativar`),
  
  reativar: (id) => api.patch(`/funcionarios/${id}/reativar`),
  
  deletar: (id) => api.delete(`/funcionarios/${id}`)
}

export const frequenciaService = {
  registrar: (frequencia) => api.post('/frequencias', frequencia),
  
  listar: () => api.get('/frequencias'),
  
  buscarPorId: (id) => api.get(`/frequencias/${id}`),
  
  buscarPorFuncionario: (funcionarioId) => api.get(`/frequencias/funcionario/${funcionarioId}`),
  
  buscarPorData: (data) => api.get(`/frequencias/data/${data}`),
  
  buscarPorPeriodo: (dataInicio, dataFim) => 
    api.get(`/frequencias/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  marcarFalta: (funcionarioId, data, observacao = '') => 
    api.post('/frequencias/marcar-falta', null, {
      params: { funcionarioId, data, observacao }
    }),
  
  atualizar: (id, frequencia) => api.put(`/frequencias/${id}`, frequencia),
  
  deletar: (id) => api.delete(`/frequencias/${id}`),
  
  relatorioMensal: (funcionarioId, mes, ano) => 
    api.get(`/frequencias/relatorio/funcionario/${funcionarioId}/mes/${mes}/ano/${ano}`),
  
  relatorioDepartamento: (departamento, dataInicio, dataFim) => 
    api.get(`/frequencias/relatorio/departamento/${departamento}`, {
      params: { dataInicio, dataFim }
    }),
  
  estatisticas: (funcionarioId, dataInicio, dataFim) => 
    api.get(`/frequencias/estatisticas/funcionario/${funcionarioId}`, {
      params: { dataInicio, dataFim }
    })
}

export const frequenciaServidorService = {
  registrar: (frequencia) => api.post('/frequencia-servidores', frequencia),
  
  listar: () => api.get('/frequencia-servidores'),
  
  buscarPorId: (id) => api.get(`/frequencia-servidores/${id}`),
  
  buscarPorFuncionario: (funcionarioId) => api.get(`/frequencia-servidores/funcionario/${funcionarioId}`),
  
  buscarPorData: (data) => api.get(`/frequencia-servidores/data/${data}`),
  
  buscarPorPeriodo: (dataInicio, dataFim) => 
    api.get(`/frequencia-servidores/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  
  buscarPorFuncionarioEPeriodo: (funcionarioId, dataInicio, dataFim) =>
    api.get(`/frequencia-servidores/funcionario/${funcionarioId}/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  
  buscarPorStatus: (status) => api.get(`/frequencia-servidores/status/${status}`),
  
  atualizar: (id, frequencia) => api.put(`/frequencia-servidores/${id}`, frequencia),
  
  deletar: (id) => api.delete(`/frequencia-servidores/${id}`),
  
  relatorioMensal: (funcionarioId, mes, ano) => 
    api.get(`/frequencia-servidores/funcionario/${funcionarioId}/mensal?mes=${mes}&ano=${ano}`),
  
  estatisticasFuncionario: (funcionarioId, dataInicio, dataFim) =>
    api.get(`/frequencia-servidores/funcionario/${funcionarioId}/estatisticas?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  
  estatisticasGerais: (dataInicio, dataFim) =>
    api.get(`/frequencia-servidores/estatisticas?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  
  buscarUltimas: () => api.get('/frequencia-servidores/ultimas'),
  
  buscarGradeMensal: (mes, ano) => api.get(`/frequencia-servidores/grade-mensal?mes=${mes}&ano=${ano}`),
  
  salvarLote: (frequencias) => api.post('/frequencia-servidores/lote', frequencias),
  
  relatorioMensal: (mes, ano) => api.get(`/frequencia-servidores/relatorio/mensal?mes=${mes}&ano=${ano}`),
  relatorioPorPeriodo: (dataInicio, dataFim) => api.get(`/frequencia-servidores/relatorio/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`),
  relatorioPorFuncionario: (funcionarioId, dataInicio, dataFim) => api.get(`/frequencia-servidores/relatorio/funcionario/${funcionarioId}?dataInicio=${dataInicio}&dataFim=${dataFim}`)
}

export const utils = {
  formatarDataAPI: (data) => {
    if (data instanceof Date) {
      return data.toISOString().split('T')[0]
    }
    return data
  },
  
  formatarDataExibicao: (data) => {
    if (typeof data === 'string') {
      const [ano, mes, dia] = data.split('-')
      return `${dia}/${mes}/${ano}`
    }
    return data
  },
  
  formatarHora: (hora) => {
    if (typeof hora === 'string' && hora.includes(':')) {
      return hora.substring(0, 5)
    }
    return hora
  },
  
  getBadgeStatus: (status) => {
    const badges = {
      'P': { class: 'badge-success', text: 'Presente' },
      'F': { class: 'badge-danger', text: 'Faltou' },
      'A': { class: 'badge-warning', text: 'Atestado' },
      'L': { class: 'badge-info', text: 'Licença' },
      'FJ': { class: 'badge-warning', text: 'Falta Justificada' }
    }
    return badges[status] || { class: 'badge-info', text: status }
  }
}

export default api
