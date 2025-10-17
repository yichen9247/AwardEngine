<template>
  <section class="name-list-section fade-in">
    <div class="section-header">
      <h2 class="section-title">📋 参与名单</h2>
    </div>

    <div class="name-controls">
      <BaseInput
        v-model="nameInput"
        placeholder="输入姓名，按回车添加"
        @keypress="handleKeyPress"
      />
      <BaseButton
        variant="primary"
        @click="handleAddName"
        :disabled="!nameInput.trim()"
      >
        添加名字
      </BaseButton>
    </div>

    <div class="name-display">
      <div v-if="names.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <div class="empty-text">暂无参与名单</div>
        <div class="empty-subtext">请添加姓名或导入名单</div>
      </div>

      <div v-else class="name-grid">
        <div
          v-for="(name, index) in names"
          :key="index"
          class="name-item"
          :class="{ selected: isNameSelected(name) }"
        >
          {{ name }}
          <button
            class="remove-btn"
            @click="handleRemoveName(index)"
            :title="`删除 ${name}`"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '../ui/BaseButton.vue'
import BaseInput from '../ui/BaseInput.vue'

interface Props {
  names: string[]
  drawnNames: string[]
}

interface Emits {
  (e: 'add-name', name: string): void
  (e: 'remove-name', index: number): void
  (e: 'import-names'): void
  (e: 'load-sample-data'): void
  (e: 'clear-all-names'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const nameInput = ref('')

const isNameSelected = (name: string) => {
  return props.drawnNames.includes(name)
}

const handleKeyPress = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    handleAddName()
  }
}

const handleAddName = () => {
  const trimmedName = nameInput.value.trim()
  if (trimmedName) {
    emit('add-name', trimmedName)
    nameInput.value = ''
  }
}

const handleRemoveName = (index: number) => {
  emit('remove-name', index)
}
</script>

<style scoped>
.name-list-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #ecf0f1;
  flex-wrap: wrap;
  gap: 1rem;
}

.section-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c3e50;
}


.name-controls {
  gap: 15px;
  display: flex;
  margin-bottom: 1.5rem;
}

.name-controls .input {
  flex: 1;
}

.name-display {
  height: 336.2px;
  overflow-y: auto;
  border: 1px solid #ecf0f1;
  border-radius: 8px;
  padding: 1rem;
  background: #fafbfc;
}

.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: #95a5a6;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-text {
  font-size: 1.2rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.empty-subtext {
  font-size: 0.9rem;
  opacity: 0.8;
}

.name-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.name-item {
  padding: 12px 16px;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  cursor: pointer;
  position: relative;
  transform-style: preserve-3d;
  perspective: 1000px;
}

.name-item:hover {
  border-color: #3498db;
  background: #e8f4f8;
}

.name-item.selected {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  border-color: #c0392b;
}

.remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 20px;
  height: 20px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.name-item:hover .remove-btn {
  opacity: 1;
}

/* 响应式 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: stretch;
  }

  .name-controls {
    flex-direction: column;
  }

  .name-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}

@media (max-width: 480px) {
  .name-list-section {
    padding: 1rem;
  }

  .name-grid {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: 8px;
  }

  .name-item {
    padding: 8px 12px;
    font-size: 0.8rem;
  }

  .section-title {
    font-size: 1rem;
  }
}

/* 滚动条样式 */
.name-display::-webkit-scrollbar {
  width: 8px;
}

.name-display::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.name-display::-webkit-scrollbar-thumb {
  background: #bdc3c7;
  border-radius: 4px;
}

.name-display::-webkit-scrollbar-thumb:hover {
  background: #95a5a6;
}
</style>