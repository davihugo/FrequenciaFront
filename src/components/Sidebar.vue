<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2 class="sidebar-title">
        <ClockIcon class="sidebar-icon" />
        FreqControl
      </h2>
    </div>
    
    <nav class="sidebar-nav">
      <RouterLink to="/" class="nav-link">
        <HomeIcon class="nav-icon" />
        <span>Dashboard</span>
      </RouterLink>
      
      <RouterLink to="/funcionarios" class="nav-link">
        <UsersIcon class="nav-icon" />
        <span>Funcionários</span>
      </RouterLink>
      
      <RouterLink to="/frequencias" class="nav-link">
        <CalendarDaysIcon class="nav-icon" />
        <span>Frequências</span>
      </RouterLink>
      
      <RouterLink to="/freq-servidores" class="nav-link">
        <ClockIcon class="nav-icon" />
        <span>Freq. Servidores</span>
      </RouterLink>
      
      <RouterLink to="/relatorio-servidores" class="nav-link">
        <DocumentTextIcon class="nav-icon" />
        <span>Rel. Servidores</span>
      </RouterLink>
      
      <RouterLink to="/relatorios" class="nav-link">
        <DocumentChartBarIcon class="nav-icon" />
        <span>Relatórios</span>
      </RouterLink>
    </nav>
  </aside>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { 
  HomeIcon, 
  UsersIcon, 
  ClockIcon, 
  DocumentChartBarIcon,
  DocumentTextIcon,
  CalendarDaysIcon
} from '@heroicons/vue/24/outline'

const menuItems = [
  {
    name: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: HomeIcon
  },
  {
    name: 'funcionarios',
    label: 'Funcionários',
    path: '/funcionarios',
    icon: UsersIcon
  },
  {
    name: 'frequencias',
    label: 'Frequências',
    path: '/frequencias',
    icon: CalendarDaysIcon
  },
  {
    name: 'relatorios',
    label: 'Relatórios',
    path: '/relatorios',
    icon: DocumentChartBarIcon
  }
]
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: var(--surface-color);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  background: linear-gradient(135deg, var(--primary-color) 0%, #4f46e5 100%);
  color: white;
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  margin: 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.sidebar-icon {
  width: 1.5rem;
  height: 1.5rem;
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s;
  font-weight: 500;
}

.nav-link:hover {
  background: var(--background-color);
  color: var(--text-primary);
}

.nav-link.router-link-active {
  background: rgb(59 130 246 / 0.1);
  color: var(--primary-color);
  border-right: 3px solid var(--primary-color);
}

.nav-icon {
  width: 1.25rem;
  height: 1.25rem;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
  }
  
  .sidebar-nav {
    display: flex;
    overflow-x: auto;
    padding: 0.5rem;
  }
  
  .nav-link {
    white-space: nowrap;
    padding: 0.5rem 1rem;
    border-radius: var(--border-radius);
    border-right: none;
  }
  
  .nav-link.router-link-active {
    background: var(--primary-color);
    color: white;
    border-right: none;
  }
}
</style>
