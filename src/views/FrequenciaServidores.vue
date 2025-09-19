<template>
  <div class="frequencia-servidores">
    <div class="page-header">
      <div class="header-content">
        <div class="title-section">
          <TableCellsIcon class="page-icon" />
          <h1 class="page-title">Grade Mensal de Frequências</h1>
        </div>
      </div>
    </div>

    <GradeMensal />
  </div>
</template>

<script setup>
import { TableCellsIcon } from '@heroicons/vue/24/outline'
import GradeMensal from '../components/GradeMensal.vue'
</script>

<style scoped>
.frequencia-servidores {
  max-width: 100%;
  padding: 0 1rem;
}

.page-header {
  margin-bottom: 2rem;
  background: linear-gradient(135deg, var(--primary-color) 0%, #4f46e5 100%);
  border-radius: 1rem;
  padding: 2rem;
  color: white;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.2);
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

@media (max-width: 768px) {
  .frequencia-servidores {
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
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }
  
  .page-icon {
    width: 1.75rem;
    height: 1.75rem;
  }
}
</style>
