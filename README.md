# Sistema de Controle de Frequência - Frontend

Interface web moderna e responsiva para o sistema de controle de frequência de funcionários, desenvolvida com Vue.js 3, Vite e design system customizado.

## 🚀 Tecnologias Utilizadas

- **Vue.js 3** - Framework JavaScript progressivo
- **Vite** - Build tool e dev server
- **Vue Router** - Roteamento SPA
- **Pinia** - Gerenciamento de estado
- **Axios** - Cliente HTTP para API
- **Heroicons** - Ícones SVG
- **date-fns** - Manipulação de datas
- **CSS Custom Properties** - Sistema de design consistente

## 📋 Funcionalidades

### 🏠 Dashboard
- Visão geral das estatísticas do dia
- Cards informativos (funcionários ativos, presenças, faltas, atestados)
- Lista de frequências do dia atual
- Ações rápidas para navegação

### 👥 Gestão de Funcionários
- Listagem com filtros avançados
- Cadastro e edição de funcionários
- Ativação/desativação de funcionários
- Busca por nome, departamento e cargo

### 📅 Controle de Frequências
- Registro de frequências com múltiplos status
- Filtros por funcionário, data e período
- Edição de registros existentes
- Cálculo automático de horas trabalhadas e extras

### 📊 Relatórios
- **Relatório Mensal**: Estatísticas completas por funcionário/mês
- **Relatório por Período**: Frequências em intervalo de datas
- **Relatório por Departamento**: Visão departamental
- **Estatísticas**: Métricas detalhadas por funcionário

## 🎨 Design System

O projeto utiliza um design system customizado com:
- **Paleta de cores** consistente e acessível
- **Tipografia** baseada na fonte Inter
- **Componentes** reutilizáveis (botões, cards, formulários)
- **Grid system** responsivo
- **Utilitários CSS** para spacing, cores e layout

## 📱 Responsividade

Interface totalmente responsiva que se adapta a:
- **Desktop** (1024px+)
- **Tablet** (768px - 1023px)
- **Mobile** (até 767px)

## ⚙️ Configuração e Instalação

### Pré-requisitos
- Node.js 20.19.0+ ou 22.12.0+
- npm ou yarn

### Instalação
```bash
# Clone o repositório
git clone [url-do-repositorio]

# Navegue até o diretório
cd frontEnd-Freq/FrontEndFreq

# Instale as dependências
npm install
```

### Desenvolvimento
```bash
# Inicie o servidor de desenvolvimento
npm run dev

# A aplicação estará disponível em http://localhost:5173
```

### Produção
```bash
# Build para produção
npm run build

# Preview do build
npm run preview
```

## 🔧 Configuração da API

O frontend está configurado para se comunicar com a API backend em `http://localhost:8080/api`.

Para alterar a URL da API, edite o arquivo `src/services/api.js`:

```javascript
const api = axios.create({
  baseURL: 'http://localhost:8080/api', // Altere aqui
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})
```

## 📁 Estrutura do Projeto

```
src/
├── assets/          # Arquivos estáticos (CSS, imagens)
├── components/      # Componentes reutilizáveis
│   ├── Navbar.vue
│   └── Sidebar.vue
├── router/          # Configuração de rotas
├── services/        # Serviços de API
├── views/           # Páginas da aplicação
│   ├── Dashboard.vue
│   ├── Funcionarios.vue
│   ├── Frequencias.vue
│   └── Relatorios.vue
├── App.vue          # Componente raiz
└── main.js          # Ponto de entrada
```

## 🎯 Funcionalidades por Página

### Dashboard
- ✅ Estatísticas em tempo real
- ✅ Frequências do dia
- ✅ Navegação rápida

### Funcionários
- ✅ CRUD completo
- ✅ Filtros avançados
- ✅ Validação de formulários
- ✅ Status ativo/inativo

### Frequências
- ✅ Registro com múltiplos campos
- ✅ Cálculo automático de horas
- ✅ Filtros por período
- ✅ Edição inline

### Relatórios
- ✅ 4 tipos de relatórios
- ✅ Exportação visual
- ✅ Gráficos e estatísticas
- ✅ Filtros dinâmicos

## 🔐 Status de Frequência

O sistema suporta os seguintes status:
- **P** - Presente
- **F** - Faltou
- **A** - Atestado
- **L** - Licença
- **FJ** - Falta Justificada

## 🎨 Customização

### Cores
As cores podem ser alteradas no arquivo `src/assets/main.css`:

```css
:root {
  --primary-color: #3b82f6;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  /* ... outras variáveis */
}
```

### Componentes
Todos os componentes seguem o padrão de design system e podem ser facilmente customizados através das classes CSS utilitárias.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🆘 Suporte

Para suporte e dúvidas:
- Abra uma issue no GitHub
- Consulte a documentação da API backend
- Verifique os logs do console do navegador

---

**Desenvolvido com ❤️ usando Vue.js 3**
