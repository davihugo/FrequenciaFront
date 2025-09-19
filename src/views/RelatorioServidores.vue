<template>
  <div class="relatorio-servidores">
    <div class="page-header">
      <div class="header-content">
        <div class="title-section">
          <DocumentChartBarIcon class="page-icon" />
          <h1 class="page-title">Relatórios de Servidores</h1>
        </div>
      </div>
    </div>

    <div class="filters-card">
      <div class="filters-header">
        <h3 class="filters-title">Filtros do Relatório</h3>
      </div>
      
      <div class="filters-body">
        <div class="filters-grid">
          <div class="filter-group">
            <label class="filter-label">Tipo de Relatório</label>
            <select v-model="filtros.tipoRelatorio" class="filter-select" @change="onTipoRelatorioChange">
              <option value="">Selecione o tipo</option>
              <option value="mensal">Relatório Mensal</option>
              <option value="periodo">Relatório por Período</option>
              <option value="funcionario">Relatório por Funcionário</option>
              <option value="departamento">Relatório por Departamento</option>
              <option value="presenca">Relatório de Presença</option>
              <option value="horas">Relatório de Horas Trabalhadas</option>
            </select>
          </div>

          <div class="filter-group" v-if="mostrarFiltroFuncionario">
            <label class="filter-label">Funcionário</label>
            <select v-model="filtros.funcionarioId" class="filter-select">
              <option value="">Todos os funcionários</option>
              <option v-for="funcionario in funcionarios" :key="funcionario.id" :value="funcionario.id">
                {{ funcionario.nome }}
              </option>
            </select>
          </div>

          <div class="filter-group" v-if="mostrarFiltroDepartamento">
            <label class="filter-label">Departamento</label>
            <select v-model="filtros.departamento" class="filter-select">
              <option value="">Todos os departamentos</option>
              <option v-for="dept in departamentos" :key="dept" :value="dept">
                {{ dept }}
              </option>
            </select>
          </div>

          <div class="filter-group" v-if="mostrarFiltroMes">
            <label class="filter-label">Mês</label>
            <select v-model="filtros.mes" class="filter-select">
              <option v-for="mes in meses" :key="mes.valor" :value="mes.valor">
                {{ mes.nome }}
              </option>
            </select>
          </div>

          <div class="filter-group" v-if="mostrarFiltroAno">
            <label class="filter-label">Ano</label>
            <select v-model="filtros.ano" class="filter-select">
              <option v-for="ano in anos" :key="ano" :value="ano">
                {{ ano }}
              </option>
            </select>
          </div>

          <div class="filter-group" v-if="mostrarFiltroPeriodo">
            <label class="filter-label">Data Início</label>
            <input v-model="filtros.dataInicio" type="date" class="filter-input" />
          </div>

          <div class="filter-group" v-if="mostrarFiltroPeriodo">
            <label class="filter-label">Data Fim</label>
            <input v-model="filtros.dataFim" type="date" class="filter-input" />
          </div>
        </div>

        <div class="filters-actions">
          <button @click="gerarRelatorio" class="btn-generate" :disabled="!podeGerar || gerando">
            <span v-if="gerando" class="loading-spinner"></span>
            <DocumentArrowDownIcon v-else class="btn-icon" />
            {{ gerando ? 'Gerando...' : 'Gerar Relatório' }}
          </button>
          
          <button @click="exportarPDF" class="btn-export" :disabled="!relatorio || gerando" v-if="relatorio">
            <DocumentIcon class="btn-icon" />
            Exportar PDF
          </button>
          
          <button @click="exportarExcel" class="btn-export" :disabled="!relatorio || gerando" v-if="relatorio">
            <TableCellsIcon class="btn-icon" />
            Exportar Excel
          </button>
        </div>
      </div>
    </div>

    <div v-if="relatorio" class="relatorio-card">
      <div class="relatorio-header">
        <h3 class="relatorio-title">{{ relatorio.titulo || 'Relatório' }}</h3>
        <div class="relatorio-info">
          <span class="info-item">
            <CalendarIcon class="info-icon" />
            {{ relatorio.periodo || '-' }}
          </span>
          <span class="info-item">
            <UsersIcon class="info-icon" />
            {{ relatorio.totalRegistros || 0 }} registros
          </span>
        </div>
      </div>

      <div v-if="relatorio.resumo && Object.keys(relatorio.resumo).length > 0" class="resumo-section">
        <h4 class="section-title">Resumo Executivo</h4>
        <div class="resumo-grid">
          <div class="resumo-card" v-for="(item, key) in relatorio.resumo" :key="key">
            <div class="resumo-valor">{{ formatarValor(item?.valor, item?.tipo) }}</div>
            <div class="resumo-label">{{ item?.label || key }}</div>
          </div>
        </div>
      </div>

      <div v-if="relatorio.colunas && relatorio.dados" class="tabela-section">
        <div class="table-container">
          <table class="relatorio-table">
            <thead>
              <tr>
                <th v-for="coluna in relatorio.colunas" :key="coluna.key" :class="coluna.class">
                  {{ coluna.label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(linha, index) in relatorio.dados" :key="index">
                <td v-for="coluna in relatorio.colunas" :key="coluna.key" :class="coluna.class">
                  {{ formatarCelula(linha[coluna.key], coluna.tipo) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="relatorio.graficos" class="graficos-section">
        <h4 class="section-title">Análise Visual</h4>
        <div class="graficos-grid">
          <div v-for="grafico in relatorio.graficos" :key="grafico.id" class="grafico-card">
            <h5 class="grafico-titulo">{{ grafico.titulo }}</h5>
            <div class="grafico-placeholder">
              <ChartBarIcon class="grafico-icon" />
              <p>Gráfico: {{ grafico.tipo }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!relatorio && !gerando" class="empty-state">
      <DocumentMagnifyingGlassIcon class="empty-icon" />
      <h3 class="empty-title">Nenhum relatório gerado</h3>
      <p class="empty-description">
        Selecione os filtros desejados e clique em "Gerar Relatório" para visualizar os dados.
      </p>
    </div>

    <div v-if="gerando" class="loading-state">
      <div class="spinner-large"></div>
      <p>Gerando relatório...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  DocumentChartBarIcon,
  DocumentArrowDownIcon,
  DocumentIcon,
  TableCellsIcon,
  CalendarIcon,
  UsersIcon,
  ChartBarIcon,
  DocumentMagnifyingGlassIcon
} from '@heroicons/vue/24/outline'
import { funcionarioService, frequenciaServidorService } from '../services/api'
import { useAlert } from '../composables/useAlert'
import { format } from 'date-fns'

const gerando = ref(false)
const funcionarios = ref([])
const departamentos = ref([])
const relatorio = ref(null)

const { showSuccess, showError, showWarning } = useAlert()

const hoje = new Date()
const filtros = ref({
  tipoRelatorio: '',
  funcionarioId: '',
  departamento: '',
  mes: hoje.getMonth() + 1,
  ano: hoje.getFullYear(),
  dataInicio: '',
  dataFim: ''
})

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

const anos = Array.from({ length: 10 }, (_, i) => hoje.getFullYear() - 5 + i)

const mostrarFiltroFuncionario = computed(() => 
  ['funcionario'].includes(filtros.value.tipoRelatorio)
)

const mostrarFiltroDepartamento = computed(() => 
  ['departamento'].includes(filtros.value.tipoRelatorio)
)

const mostrarFiltroMes = computed(() => 
  ['mensal'].includes(filtros.value.tipoRelatorio)
)

const mostrarFiltroAno = computed(() => 
  ['mensal'].includes(filtros.value.tipoRelatorio)
)

const mostrarFiltroPeriodo = computed(() => 
  ['periodo', 'presenca', 'horas'].includes(filtros.value.tipoRelatorio)
)

const podeGerar = computed(() => {
  if (!filtros.value.tipoRelatorio) return false
  
  switch (filtros.value.tipoRelatorio) {
    case 'mensal':
      return filtros.value.mes && filtros.value.ano
    case 'periodo':
    case 'presenca':
    case 'horas':
      return filtros.value.dataInicio && filtros.value.dataFim
    case 'funcionario':
      return filtros.value.funcionarioId
    case 'departamento':
      return filtros.value.departamento
    default:
      return true
  }
})

const carregarDados = async () => {
  try {
    const respFuncionarios = await funcionarioService.listar()
    funcionarios.value = respFuncionarios.data
    
    const deptSet = new Set(funcionarios.value.map(f => f.departamento).filter(Boolean))
    departamentos.value = Array.from(deptSet).sort()
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
    showError('Erro ao carregar dados iniciais')
  }
}

const onTipoRelatorioChange = () => {
  relatorio.value = null
  
  if (filtros.value.tipoRelatorio === 'periodo') {
    const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
    
    filtros.value.dataInicio = format(primeiroDia, 'yyyy-MM-dd')
    filtros.value.dataFim = format(ultimoDia, 'yyyy-MM-dd')
  }
}

const gerarRelatorio = async () => {
  gerando.value = true
  try {
    let dados = null
    
    switch (filtros.value.tipoRelatorio) {
      case 'mensal':
        dados = await gerarRelatorioMensal()
        break
      case 'periodo':
        dados = await gerarRelatorioPeriodo()
        break
      case 'funcionario':
        dados = await gerarRelatorioFuncionario()
        break
      case 'departamento':
        dados = await gerarRelatorioDepartamento()
        break
      case 'presenca':
        dados = await gerarRelatorioPresenca()
        break
      case 'horas':
        dados = await gerarRelatorioHoras()
        break
    }
    
    relatorio.value = dados
    showSuccess('Relatório gerado com sucesso!')
  } catch (error) {
    console.error('Erro ao gerar relatório:', error)
    showError('Erro ao gerar relatório: ' + (error.response?.data || error.message))
  } finally {
    gerando.value = false
  }
}

const gerarRelatorioMensal = async () => {
  const response = await frequenciaServidorService.relatorioMensal(filtros.value.mes, filtros.value.ano)
  
  const dados = response.data || {}
  const dadosRelatorio = dados.dados || []
  
  return {
    titulo: `Relatório Mensal - ${meses[filtros.value.mes - 1].nome}/${filtros.value.ano}`,
    periodo: `${meses[filtros.value.mes - 1].nome}/${filtros.value.ano}`,
    totalRegistros: dadosRelatorio.length,
    resumo: {
      totalFuncionarios: { 
        label: 'Total de Funcionários', 
        valor: dados.totalFuncionarios || 0, 
        tipo: 'numero' 
      },
      mediaPresenca: { 
        label: 'Média de Presença', 
        valor: dados.mediaPresenca || 0, 
        tipo: 'percentual' 
      },
      funcionariosBaixaPresenca: { 
        label: 'Baixa Presença', 
        valor: dados.funcionariosBaixaPresenca || 0, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'funcionario', label: 'Funcionário', tipo: 'texto' },
      { key: 'departamento', label: 'Departamento', tipo: 'texto' },
      { key: 'presencas', label: 'Presenças', tipo: 'numero' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' },
      { key: 'atestados', label: 'Atestados', tipo: 'numero' },
      { key: 'licencas', label: 'Licenças', tipo: 'numero' },
      { key: 'faltasJustificadas', label: 'Faltas Just.', tipo: 'numero' },
      { key: 'percentual', label: 'Percentual', tipo: 'percentual' }
    ],
    dados: dadosRelatorio
  }
}

const gerarRelatorioPeriodo = async () => {
  const response = await frequenciaServidorService.relatorioPorPeriodo(filtros.value.dataInicio, filtros.value.dataFim)
  
  const dados = response.data || {}
  const dadosRelatorio = dados.dados || []
  
  const totalRegistros = dados.totalRegistros || 0
  const totalFuncionarios = dadosRelatorio.length
  const totalPresencas = dadosRelatorio.reduce((sum, item) => sum + (item.presencas || 0), 0)
  const totalFaltas = dadosRelatorio.reduce((sum, item) => sum + (item.faltas || 0), 0)
  const mediaPresencas = totalFuncionarios > 0 ? (totalPresencas / totalFuncionarios) : 0
  
  return {
    titulo: `Relatório por Período - ${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    periodo: `${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    totalRegistros: totalRegistros,
    resumo: {
      totalFuncionarios: { 
        label: 'Total de Funcionários', 
        valor: totalFuncionarios, 
        tipo: 'numero' 
      },
      totalRegistros: { 
        label: 'Total de Registros', 
        valor: totalRegistros, 
        tipo: 'numero' 
      },
      mediaPresencas: { 
        label: 'Média de Presenças', 
        valor: Math.round(mediaPresencas * 100) / 100, 
        tipo: 'numero' 
      },
      totalPresencas: { 
        label: 'Total de Presenças', 
        valor: totalPresencas, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'funcionario', label: 'Funcionário', tipo: 'texto' },
      { key: 'departamento', label: 'Departamento', tipo: 'texto' },
      { key: 'presencas', label: 'Presenças', tipo: 'numero' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' },
      { key: 'atestados', label: 'Atestados', tipo: 'numero' },
      { key: 'licencas', label: 'Licenças', tipo: 'numero' },
      { key: 'faltasJustificadas', label: 'Faltas Just.', tipo: 'numero' },
      { key: 'totalRegistros', label: 'Total', tipo: 'numero' }
    ],
    dados: dadosRelatorio
  }
}

const gerarRelatorioFuncionario = async () => {
  const funcionario = funcionarios.value.find(f => f.id == filtros.value.funcionarioId)
  
  const hoje = new Date()
  const dataFim = format(hoje, 'yyyy-MM-dd')
  const dataInicio = format(new Date(hoje.getFullYear(), hoje.getMonth() - 2, 1), 'yyyy-MM-dd')
  
  const response = await frequenciaServidorService.relatorioPorFuncionario(
    filtros.value.funcionarioId, 
    dataInicio, 
    dataFim
  )
  
  const dados = response.data || {}
  const dadosMensais = dados.dadosMensais || []
  const resumoGeral = dados.resumoGeral || {}
  
  return {
    titulo: `Relatório Individual - ${funcionario?.nome}`,
    periodo: `${formatarData(dataInicio)} a ${formatarData(dataFim)}`,
    totalRegistros: dados.totalRegistros || 0,
    resumo: {
      totalPresencas: { 
        label: 'Total de Presenças', 
        valor: resumoGeral.P || 0, 
        tipo: 'numero' 
      },
      totalFaltas: { 
        label: 'Total de Faltas', 
        valor: resumoGeral.F || 0, 
        tipo: 'numero' 
      },
      totalAtestados: { 
        label: 'Total de Atestados', 
        valor: resumoGeral.A || 0, 
        tipo: 'numero' 
      },
      totalLicencas: { 
        label: 'Total de Licenças', 
        valor: resumoGeral.L || 0, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'periodo', label: 'Período', tipo: 'texto' },
      { key: 'presencas', label: 'Presenças', tipo: 'numero' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' },
      { key: 'atestados', label: 'Atestados', tipo: 'numero' },
      { key: 'licencas', label: 'Licenças', tipo: 'numero' },
      { key: 'faltasJustificadas', label: 'Faltas Just.', tipo: 'numero' }
    ],
    dados: dadosMensais
  }
}

const gerarRelatorioDepartamento = async () => {
  const hoje = new Date()
  const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
  
  const dataInicio = format(primeiroDia, 'yyyy-MM-dd')
  const dataFim = format(ultimoDia, 'yyyy-MM-dd')
  
  const response = await frequenciaServidorService.relatorioPorPeriodo(dataInicio, dataFim)
  
  const dados = response.data || {}
  const dadosRelatorio = (dados.dados || []).filter(item => 
    item.departamento === filtros.value.departamento
  )
  
  const totalFuncionarios = dadosRelatorio.length
  const totalPresencas = dadosRelatorio.reduce((sum, item) => sum + (item.presencas || 0), 0)
  const totalFaltas = dadosRelatorio.reduce((sum, item) => sum + (item.faltas || 0), 0)
  const mediaPresencas = totalFuncionarios > 0 ? (totalPresencas / totalFuncionarios) : 0
  
  return {
    titulo: `Relatório por Departamento - ${filtros.value.departamento}`,
    periodo: `${formatarData(dataInicio)} a ${formatarData(dataFim)}`,
    totalRegistros: dadosRelatorio.reduce((sum, item) => sum + (item.totalRegistros || 0), 0),
    resumo: {
      totalFuncionarios: { 
        label: 'Funcionários do Depto', 
        valor: totalFuncionarios, 
        tipo: 'numero' 
      },
      mediaPresencas: { 
        label: 'Média de Presenças', 
        valor: Math.round(mediaPresencas * 100) / 100, 
        tipo: 'numero' 
      },
      totalPresencas: { 
        label: 'Total de Presenças', 
        valor: totalPresencas, 
        tipo: 'numero' 
      },
      totalFaltas: { 
        label: 'Total de Faltas', 
        valor: totalFaltas, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'funcionario', label: 'Funcionário', tipo: 'texto' },
      { key: 'presencas', label: 'Presenças', tipo: 'numero' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' },
      { key: 'atestados', label: 'Atestados', tipo: 'numero' },
      { key: 'licencas', label: 'Licenças', tipo: 'numero' },
      { key: 'faltasJustificadas', label: 'Faltas Just.', tipo: 'numero' },
      { key: 'totalRegistros', label: 'Total', tipo: 'numero' }
    ],
    dados: dadosRelatorio
  }
}

const gerarRelatorioPresenca = async () => {
  const response = await frequenciaServidorService.relatorioPorPeriodo(filtros.value.dataInicio, filtros.value.dataFim)
  
  const dados = response.data || {}
  const dadosRelatorio = dados.dados || []
  
  const dadosComPercentual = dadosRelatorio.map(item => {
    const totalDias = (item.presencas || 0) + (item.faltas || 0) + (item.atestados || 0) + (item.licencas || 0) + (item.faltasJustificadas || 0)
    const percentualPresenca = totalDias > 0 ? ((item.presencas || 0) / totalDias * 100) : 0
    
    return {
      ...item,
      totalDias,
      percentualPresenca: Math.round(percentualPresenca * 100) / 100
    }
  })
  
  dadosComPercentual.sort((a, b) => b.percentualPresenca - a.percentualPresenca)
  
  const mediaPresenca = dadosComPercentual.length > 0 ? 
    dadosComPercentual.reduce((sum, item) => sum + item.percentualPresenca, 0) / dadosComPercentual.length : 0
  
  const funcionariosExcelentes = dadosComPercentual.filter(item => item.percentualPresenca >= 95).length
  const funcionariosBaixaPresenca = dadosComPercentual.filter(item => item.percentualPresenca < 85).length
  
  return {
    titulo: `Relatório de Presença - ${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    periodo: `${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    totalRegistros: dados.totalRegistros || 0,
    resumo: {
      mediaPresenca: { 
        label: 'Média de Presença', 
        valor: Math.round(mediaPresenca * 100) / 100, 
        tipo: 'percentual' 
      },
      funcionariosExcelentes: { 
        label: 'Presença ≥ 95%', 
        valor: funcionariosExcelentes, 
        tipo: 'numero' 
      },
      funcionariosBaixaPresenca: { 
        label: 'Presença < 85%', 
        valor: funcionariosBaixaPresenca, 
        tipo: 'numero' 
      },
      totalFuncionarios: { 
        label: 'Total Analisados', 
        valor: dadosComPercentual.length, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'funcionario', label: 'Funcionário', tipo: 'texto' },
      { key: 'departamento', label: 'Departamento', tipo: 'texto' },
      { key: 'presencas', label: 'Presenças', tipo: 'numero' },
      { key: 'totalDias', label: 'Total Dias', tipo: 'numero' },
      { key: 'percentualPresenca', label: 'Percentual', tipo: 'percentual' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' },
      { key: 'atestados', label: 'Atestados', tipo: 'numero' }
    ],
    dados: dadosComPercentual
  }
}

const gerarRelatorioHoras = async () => {
  const response = await frequenciaServidorService.relatorioPorPeriodo(filtros.value.dataInicio, filtros.value.dataFim)
  
  const dados = response.data || {}
  const dadosRelatorio = dados.dados || []
  
  const dadosComHoras = dadosRelatorio.map(item => {
    const horasEstimadas = (item.presencas || 0) * 8
    const diasTrabalhados = item.presencas || 0
    const mediaHorasDia = diasTrabalhados > 0 ? horasEstimadas / diasTrabalhados : 0
    
    return {
      ...item,
      horasEstimadas,
      diasTrabalhados,
      mediaHorasDia: Math.round(mediaHorasDia * 100) / 100
    }
  })
  
  dadosComHoras.sort((a, b) => b.horasEstimadas - a.horasEstimadas)
  
  const totalHoras = dadosComHoras.reduce((sum, item) => sum + item.horasEstimadas, 0)
  const mediaDiasTrabalho = dadosComHoras.length > 0 ? 
    dadosComHoras.reduce((sum, item) => sum + item.diasTrabalhados, 0) / dadosComHoras.length : 0
  
  return {
    titulo: `Relatório de Horas Estimadas - ${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    periodo: `${formatarData(filtros.value.dataInicio)} a ${formatarData(filtros.value.dataFim)}`,
    totalRegistros: dados.totalRegistros || 0,
    resumo: {
      totalHoras: { 
        label: 'Total de Horas', 
        valor: totalHoras, 
        tipo: 'numero' 
      },
      mediaDiasTrabalho: { 
        label: 'Média Dias/Funcionário', 
        valor: Math.round(mediaDiasTrabalho * 100) / 100, 
        tipo: 'numero' 
      },
      totalFuncionarios: { 
        label: 'Total Funcionários', 
        valor: dadosComHoras.length, 
        tipo: 'numero' 
      },
      mediaHorasFuncionario: { 
        label: 'Média Horas/Funcionário', 
        valor: dadosComHoras.length > 0 ? Math.round((totalHoras / dadosComHoras.length) * 100) / 100 : 0, 
        tipo: 'numero' 
      }
    },
    colunas: [
      { key: 'funcionario', label: 'Funcionário', tipo: 'texto' },
      { key: 'departamento', label: 'Departamento', tipo: 'texto' },
      { key: 'diasTrabalhados', label: 'Dias Trabalhados', tipo: 'numero' },
      { key: 'horasEstimadas', label: 'Horas Estimadas', tipo: 'numero' },
      { key: 'mediaHorasDia', label: 'Média h/dia', tipo: 'numero' },
      { key: 'faltas', label: 'Faltas', tipo: 'numero' }
    ],
    dados: dadosComHoras
  }
}

const formatarValor = (valor, tipo) => {
  if (valor === null || valor === undefined || valor === '') {
    return '-'
  }
  
  const numeroValor = typeof valor === 'string' ? parseFloat(valor) : valor
  
  switch (tipo) {
    case 'percentual':
      return isNaN(numeroValor) ? '-' : `${numeroValor}%`
    case 'moeda':
      return isNaN(numeroValor) ? '-' : `R$ ${numeroValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    case 'numero':
      return isNaN(numeroValor) ? '-' : numeroValor.toLocaleString('pt-BR')
    default:
      return valor
  }
}

const formatarCelula = (valor, tipo) => {
  if (valor === null || valor === undefined) return '-'
  return formatarValor(valor, tipo)
}

const formatarData = (data) => {
  if (!data) return ''
  try {
    const dataObj = new Date(data + 'T00:00:00')
    return dataObj.toLocaleDateString('pt-BR')
  } catch (error) {
    return data
  }
}

const exportarPDF = () => {
  showWarning('Funcionalidade de exportação PDF em desenvolvimento')
}

const exportarExcel = () => {
  showWarning('Funcionalidade de exportação Excel em desenvolvimento')
}

onMounted(() => {
  carregarDados()
})
</script>

<style scoped>
.relatorio-servidores {
  max-width: 100%;
  padding: 0 1rem;
}

.page-header {
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  border-radius: 1rem;
  padding: 2rem;
  color: white;
  box-shadow: 0 10px 25px rgba(5, 150, 105, 0.2);
}

.header-content {
  display: flex;
  justify-content: center;
  align-items: center;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-icon {
  width: 2.5rem;
  height: 2.5rem;
  opacity: 0.9;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: -0.025em;
}

.filters-card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border-color);
  margin-bottom: 2rem;
}

.filters-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.filters-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

.filters-body {
  padding: 1.5rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.875rem;
}

.filter-select,
.filter-input {
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.filter-select:focus,
.filter-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filters-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-generate {
  padding: 0.875rem 2rem;
  background: linear-gradient(135deg, var(--primary-color) 0%, #4f46e5 100%);
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.btn-generate:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
}

.btn-generate:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-export {
  padding: 0.875rem 1.5rem;
  background: white;
  color: var(--primary-color);
  border: 2px solid var(--primary-color);
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-export:hover:not(:disabled) {
  background: var(--primary-color);
  color: white;
  transform: translateY(-1px);
}

.btn-icon {
  width: 1.25rem;
  height: 1.25rem;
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

.relatorio-card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border-color);
  margin-bottom: 2rem;
}

.relatorio-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.relatorio-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-primary);
}

.relatorio-info {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.info-icon {
  width: 1rem;
  height: 1rem;
}

.resumo-section {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  color: var(--text-primary);
}

.resumo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.resumo-card {
  background: var(--background-color);
  padding: 1.5rem;
  border-radius: 0.75rem;
  text-align: center;
}

.resumo-valor {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.resumo-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.tabela-section {
  padding: 1.5rem;
}

.table-container {
  overflow-x: auto;
}

.relatorio-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.relatorio-table th,
.relatorio-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.relatorio-table th {
  background: var(--background-color);
  font-weight: 600;
  color: var(--text-primary);
}

.relatorio-table tbody tr:hover {
  background: rgba(59, 130, 246, 0.05);
}

.graficos-section {
  padding: 1.5rem;
  border-top: 1px solid var(--border-color);
}

.graficos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.grafico-card {
  background: var(--background-color);
  padding: 1.5rem;
  border-radius: 0.75rem;
}

.grafico-titulo {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  color: var(--text-primary);
}

.grafico-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--text-secondary);
}

.grafico-icon {
  width: 3rem;
  height: 3rem;
  margin-bottom: 0.5rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  color: var(--text-secondary);
}

.empty-icon {
  width: 4rem;
  height: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
}

.empty-description {
  font-size: 1rem;
  margin: 0;
  max-width: 400px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.spinner-large {
  width: 3rem;
  height: 3rem;
  border: 4px solid var(--border-color);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@media (max-width: 768px) {
  .relatorio-servidores {
    padding: 0 0.5rem;
  }
  
  .page-header {
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }
  
  .title-section {
    flex-direction: column;
    text-align: center;
    gap: 0.75rem;
  }
  
  .page-icon {
    width: 2rem;
    height: 2rem;
  }
  
  .page-title {
    font-size: 1.875rem;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .filters-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .relatorio-header {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
  
  .resumo-grid {
    grid-template-columns: 1fr;
  }
  
  .graficos-grid {
    grid-template-columns: 1fr;
  }
}
</style>
