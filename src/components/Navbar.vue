<template>
  <header class="navbar">
    <div class="navbar-content">
      <div class="navbar-left">
        <h1 class="page-title">{{ pageTitle }}</h1>
      </div>
      
      <div class="navbar-right">
        <div class="current-time">
          <ClockIcon class="time-icon" />
          {{ currentTime }}
        </div>
        
        <div class="user-info">
          <UserCircleIcon class="user-icon" />
          <span class="user-name">Administrador</span>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ClockIcon, UserCircleIcon } from '@heroicons/vue/24/outline'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const route = useRoute()
const currentTime = ref('')

const pageTitle = computed(() => {
  const titles = {
    '/': 'Dashboard',
    '/funcionarios': 'Funcionários',
    '/frequencias': 'Frequências',
    '/relatorios': 'Relatórios'
  }
  return titles[route.path] || 'Sistema de Frequência'
})

const updateTime = () => {
  currentTime.value = format(new Date(), 'dd/MM/yyyy - HH:mm:ss', { locale: ptBR })
}

let timeInterval

onMounted(() => {
  updateTime()
  timeInterval = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
.navbar {
  background: var(--surface-color);
  border-bottom: 1px solid var(--border-color);
  padding: 1.25rem 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.navbar-content {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  align-items: center;
  gap: 1rem;
  width: 100%;
}

.navbar-left {
  display: flex;
  justify-content: center;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  text-align: center;
  letter-spacing: -0.025em;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.current-time {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
}

.time-icon {
  width: 1rem;
  height: 1rem;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-primary);
  font-weight: 500;
}

.user-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--text-secondary);
}

.user-name {
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .navbar {
    padding: 1rem;
  }
  
  .navbar-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .navbar-left {
    order: 1;
  }
  
  .navbar-right {
    order: 2;
    justify-content: center;
    gap: 1rem;
  }
  
  .page-title {
    font-size: 1.5rem;
    text-align: center;
  }
}
</style>
