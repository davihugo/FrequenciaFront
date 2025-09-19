<script setup>
import { RouterView } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import AlertContainer from './components/AlertContainer.vue'
</script>

<template>
  <div class="app-layout">
    <Sidebar />
    <div class="main-content">
      <Navbar />
      <main class="content">
        <RouterView />
      </main>
    </div>
    <AlertContainer />
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  padding: 2rem;
  background: var(--background-color);
}

@media (max-width: 768px) {
  .app-layout {
    flex-direction: column;
  }
}
</style>
