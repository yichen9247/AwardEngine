<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <span v-if="loading" class="loading"></span>
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'orange' | 'green' | 'blue' | 'purple'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
}

interface Emits {
  (e: 'click'): void
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  fullWidth: false
})

const emit = defineEmits<Emits>()

const buttonClasses = computed(() => [
  'btn',
  `btn-${props.variant}`,
  `btn-${props.size}`,
  {
    'btn-loading': props.loading,
    'btn-full-width': props.fullWidth
  }
])

const handleClick = () => {
  if (!props.disabled && !props.loading) {
    emit('click')
  }
}
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  white-space: nowrap;
  font-family: inherit;
}

.btn:focus {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

/* 尺寸 */
.btn-sm {
  padding: 8px 12px;
  font-size: 0.875rem;
}

.btn-md {
  padding: 12px 20px;
  font-size: 1rem;
}

.btn-lg {
  padding: 16px 24px;
  font-size: 1.125rem;
}

/* 颜色变体 */
.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #7f8c8d;
}

.btn-success {
  background: #27ae60;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #229954;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c0392b;
}

.btn-orange {
  background: linear-gradient(135deg, #f39c12, #e67e22);
  color: white;
}

.btn-orange:hover:not(:disabled) {
  background: linear-gradient(135deg, #e67e22, #d35400);
}

.btn-green {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  color: white;
}

.btn-green:hover:not(:disabled) {
  background: linear-gradient(135deg, #27ae60, #229954);
}

.btn-blue {
  background: #3498db;
  color: white;
}

.btn-blue:hover:not(:disabled) {
  background: #2980b9;
}

.btn-purple {
  background: linear-gradient(135deg, #9b59b6, #8e44ad);
  color: white;
}

.btn-purple:hover:not(:disabled) {
  background: linear-gradient(135deg, #8e44ad, #7d3c98);
}

/* 状态 */
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.btn-loading {
  cursor: wait;
}

.btn-full-width {
  width: 100%;
}

/* 加载动画 */
.loading {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-radius: 50%;
  border-top-color: currentColor;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>