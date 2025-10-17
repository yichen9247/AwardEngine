<template>
  <input
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :class="inputClasses"
    @input="handleInput"
    @keyup="handleKeyup"
    @keypress="handleKeypress"
    @focus="handleFocus"
    @blur="handleBlur"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string | number
  type?: 'text' | 'number' | 'email' | 'tel' | 'password'
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'filled'
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'keyup', event: KeyboardEvent): void
  (e: 'keypress', event: KeyboardEvent): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: '',
  disabled: false,
  readonly: false,
  size: 'md',
  variant: 'default'
})

const emit = defineEmits<Emits>()

const inputClasses = computed(() => [
  'input',
  `input-${props.size}`,
  `input-${props.variant}`,
  {
    'input-disabled': props.disabled,
    'input-readonly': props.readonly
  }
])

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  let value: string | number = target.value

  if (props.type === 'number') {
    value = target.value === '' ? '' : Number(target.value)
  }

  emit('update:modelValue', value)
}

const handleKeyup = (event: KeyboardEvent) => {
  emit('keyup', event)
}

const handleKeypress = (event: KeyboardEvent) => {
  emit('keypress', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}
</script>

<style scoped>
.input {
  width: 100%;
  outline: none;
  border-radius: 8px;
  font-family: inherit;
  transition: all 0.3s;
  border: 2px solid #ecf0f1;
}

.input:focus {
  border-color: #3498db;
}

/* 尺寸 */
.input-sm {
  padding: 8px 12px;
  font-size: 0.875rem;
}

.input-md {
  padding: 12px 16px;
  font-size: 1rem;
}

.input-lg {
  padding: 16px 20px;
  font-size: 1.125rem;
}
/* 状态 */
.input:disabled {
  cursor: not-allowed;
}

.input:readonly {
  color: #7f8c8d;
  background: #f8f9fa;
}

.input::placeholder {
  color: #95a5a6;
}
</style>