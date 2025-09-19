<template>
  <div class="alert-container">
    <Alert
      v-for="alert in alerts"
      :key="alert.id"
      :type="alert.type"
      :title="alert.title"
      :message="alert.message"
      :duration="alert.duration"
      :persistent="alert.persistent"
      @close="removeAlert(alert.id)"
    />
  </div>
</template>

<script setup>
import Alert from './Alert.vue'
import { useAlert } from '../composables/useAlert'

const { alerts, removeAlert } = useAlert()
</script>

<style scoped>
.alert-container {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  pointer-events: none;
}

.alert-container > * {
  pointer-events: auto;
}

@media (max-width: 768px) {
  .alert-container {
    top: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
  }
}
</style>
