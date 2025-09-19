<template>
  <Transition name="alert">
    <div v-if="show" :class="['alert', `alert-${type}`]">
      <div class="alert-content">
        <div class="alert-icon">
          <CheckCircleIcon v-if="type === 'success'" />
          <ExclamationTriangleIcon v-if="type === 'warning'" />
          <XCircleIcon v-if="type === 'error'" />
          <InformationCircleIcon v-if="type === 'info'" />
        </div>
        
        <div class="alert-message">
          <h4 v-if="title" class="alert-title">{{ title }}</h4>
          <p class="alert-text">{{ message }}</p>
        </div>
        
        <button @click="close" class="alert-close">
          <XMarkIcon />
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  InformationCircleIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const props = defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    required: true
  },
  duration: {
    type: Number,
    default: 5000
  },
  persistent: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const show = ref(true)
let timeoutId = null

const close = () => {
  show.value = false
  emit('close')
}

const startTimer = () => {
  if (!props.persistent && props.duration > 0) {
    timeoutId = setTimeout(() => {
      close()
    }, props.duration)
  }
}

const clearTimer = () => {
  if (timeoutId) {
    clearTimeout(timeoutId)
    timeoutId = null
  }
}

watch(() => props.duration, () => {
  clearTimer()
  startTimer()
})

onMounted(() => {
  startTimer()
})
</script>

<style scoped>
.alert {
  position: relative;
  width: 100%;
  min-width: 300px;
  max-width: 500px;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-lg);
  border: 1px solid;
  backdrop-filter: blur(10px);
}

.alert-success {
  background: rgba(255, 255, 255, 0.95);
  border-color: var(--success-color);
  color: var(--success-color);
  border-left: 4px solid var(--success-color);
}

.alert-error {
  background: rgba(255, 255, 255, 0.95);
  border-color: var(--danger-color);
  color: var(--danger-color);
  border-left: 4px solid var(--danger-color);
}

.alert-warning {
  background: rgba(255, 255, 255, 0.95);
  border-color: var(--warning-color);
  color: var(--warning-color);
  border-left: 4px solid var(--warning-color);
}

.alert-info {
  background: rgba(255, 255, 255, 0.95);
  border-color: var(--primary-color);
  color: var(--primary-color);
  border-left: 4px solid var(--primary-color);
}

.alert-content {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
}

.alert-icon {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
}

.alert-icon svg {
  width: 100%;
  height: 100%;
}

.alert-message {
  flex: 1;
  min-width: 0;
}

.alert-title {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0 0 0.25rem 0;
}

.alert-text {
  font-size: 0.875rem;
  margin: 0;
  line-height: 1.4;
}

.alert-close {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: var(--border-radius);
  transition: background-color 0.2s;
}

.alert-close:hover {
  background: rgba(0, 0, 0, 0.1);
}

.alert-close svg {
  width: 1rem;
  height: 1rem;
}

/* Transições */
.alert-enter-active,
.alert-leave-active {
  transition: all 0.3s ease;
}

.alert-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.alert-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

@media (max-width: 768px) {
  .alert {
    top: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
    min-width: auto;
    max-width: none;
  }
}
</style>
