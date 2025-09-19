# Sistema de Alertas - Documentação

## 📋 Visão Geral

O sistema de alertas fornece feedback visual consistente para todas as operações da aplicação. Os alertas aparecem no canto superior direito da tela e desaparecem automaticamente após um tempo determinado.

## 🎨 Tipos de Alertas

### ✅ Sucesso (Success)
- **Cor**: Verde
- **Uso**: Operações concluídas com êxito
- **Duração**: 5 segundos
- **Exemplo**: "Funcionário salvo com sucesso!"

### ❌ Erro (Error)
- **Cor**: Vermelho
- **Uso**: Erros e falhas nas operações
- **Duração**: 7 segundos (mais tempo para leitura)
- **Exemplo**: "Erro ao salvar funcionário"

### ⚠️ Aviso (Warning)
- **Cor**: Amarelo/Laranja
- **Uso**: Avisos e validações
- **Duração**: 5 segundos
- **Exemplo**: "Preencha todos os campos obrigatórios"

### ℹ️ Informação (Info)
- **Cor**: Azul
- **Uso**: Informações gerais e dicas
- **Duração**: 5 segundos
- **Exemplo**: "10 registros carregados"

## 🚀 Como Usar

### 1. Importar o Composable

```javascript
import { useAlert } from '../composables/useAlert'

// No setup da página/componente
const { showSuccess, showError, showWarning, showInfo } = useAlert()
```

### 2. Métodos de Conveniência

```javascript
// Sucesso
showSuccess('Operação realizada com sucesso!')
showSuccess('Dados salvos!', 'Parabéns!') // Com título customizado

// Erro
showError('Algo deu errado')
showError('Falha na conexão', 'Erro de Rede')

// Aviso
showWarning('Atenção: Esta ação não pode ser desfeita')
showWarning('Campos obrigatórios', 'Validação')

// Informação
showInfo('Dados carregados com sucesso')
showInfo('10 registros encontrados', 'Resultado da Busca')
```

### 3. Método Avançado

```javascript
import { useAlert } from '../composables/useAlert'

const { showAlert } = useAlert()

// Alerta customizado
showAlert({
  type: 'success',           // 'success', 'error', 'warning', 'info'
  title: 'Título Custom',    // Opcional
  message: 'Mensagem aqui',  // Obrigatório
  duration: 10000,           // 10 segundos (opcional, padrão: 5000)
  persistent: false          // Se true, não desaparece automaticamente
})

// Alerta persistente (precisa ser fechado manualmente)
showAlert({
  type: 'warning',
  title: 'Ação Irreversível',
  message: 'Esta ação não pode ser desfeita. Tem certeza?',
  persistent: true
})
```

### 4. Gerenciamento Global

```javascript
import { useAlert } from '../composables/useAlert'

const { clearAllAlerts, removeAlert } = useAlert()

// Limpar todos os alertas
clearAllAlerts()

// Remover alerta específico (retorna ID ao criar)
const alertId = showSuccess('Mensagem')
removeAlert(alertId)
```

## 📱 Características

### Responsividade
- **Desktop**: Canto superior direito
- **Mobile**: Largura total, margem reduzida

### Animações
- **Entrada**: Desliza da direita
- **Saída**: Desliza para a direita
- **Duração**: 300ms com easing suave

### Empilhamento
- Múltiplos alertas são empilhados verticalmente
- Novos alertas aparecem no topo
- Espaçamento de 0.5rem entre alertas

### Interatividade
- **Botão X**: Fecha o alerta manualmente
- **Auto-close**: Fecha automaticamente após o tempo definido
- **Hover**: Pausa o timer de auto-close

## 🎯 Boas Práticas

### ✅ Faça
- Use mensagens claras e concisas
- Escolha o tipo correto de alerta
- Forneça contexto suficiente
- Use títulos descritivos quando necessário

```javascript
// ✅ Bom
showSuccess('Funcionário João Silva foi cadastrado com sucesso!')
showError('Não foi possível conectar ao servidor. Verifique sua conexão.')

// ✅ Muito bom - com título
showError('Verifique os dados informados', 'Erro de Validação')
```

### ❌ Evite
- Mensagens muito longas
- Alertas desnecessários
- Múltiplos alertas simultâneos para a mesma ação
- Linguagem técnica para usuários finais

```javascript
// ❌ Ruim
showError('Error 500: Internal Server Error')
showInfo('Data loaded') // Muito genérico

// ❌ Muito ruim
showSuccess('Success')
```

### 📋 Quando Usar Cada Tipo

#### Success ✅
- Salvamento de dados
- Cadastros realizados
- Atualizações bem-sucedidas
- Exclusões confirmadas
- Uploads concluídos

#### Error ❌
- Falhas de conexão
- Erros de servidor
- Dados inválidos
- Operações que falharam
- Problemas de autenticação

#### Warning ⚠️
- Validações de formulário
- Confirmações necessárias
- Limites atingidos
- Dados incompletos
- Ações que precisam de atenção

#### Info ℹ️
- Dados carregados
- Status de operações
- Dicas para o usuário
- Contadores e estatísticas
- Informações contextuais

## 🔧 Configuração Avançada

### Personalizar Durações Padrão

```javascript
// No composable useAlert.js, você pode alterar:
const showSuccess = (message, title = 'Sucesso!', options = {}) => {
  return showAlert({
    type: 'success',
    title,
    message,
    duration: 3000, // 3 segundos em vez de 5
    ...options
  })
}
```

### Estilos Customizados

Os alertas usam as variáveis CSS do sistema de design:

```css
:root {
  --success-color: #10b981;
  --danger-color: #ef4444;
  --warning-color: #f59e0b;
  --primary-color: #3b82f6;
}
```

## 📊 Exemplos Práticos

### Formulário de Funcionário

```javascript
const salvarFuncionario = async () => {
  try {
    // Validação
    if (!funcionario.nome) {
      showWarning('O nome é obrigatório', 'Campo Obrigatório')
      return
    }
    
    // Salvamento
    await funcionarioService.criar(funcionario)
    showSuccess(`Funcionário ${funcionario.nome} cadastrado com sucesso!`)
    
  } catch (error) {
    if (error.response?.status === 409) {
      showError('Já existe um funcionário com esta matrícula', 'Matrícula Duplicada')
    } else {
      showError('Não foi possível salvar o funcionário. Tente novamente.', 'Erro no Servidor')
    }
  }
}
```

### Carregamento de Dados

```javascript
const carregarDados = async () => {
  try {
    const response = await api.get('/funcionarios')
    
    if (response.data.length === 0) {
      showInfo('Nenhum funcionário encontrado', 'Lista Vazia')
    } else {
      showInfo(`${response.data.length} funcionário(s) carregado(s)`, 'Dados Atualizados')
    }
    
  } catch (error) {
    showError('Erro ao carregar funcionários', 'Falha na Conexão')
  }
}
```

---

**💡 Dica**: Os alertas são uma parte fundamental da experiência do usuário. Use-os de forma consistente em toda a aplicação para manter a interface intuitiva e informativa.
