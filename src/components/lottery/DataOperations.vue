<template>
  <div class="data-operations fade-in">
    <div class="data-operations-card">
      <div class="data-operations-content">
        <div class="file-input-wrapper">
          <BaseButton
            variant="orange"
            @click="triggerFileInput"
            :loading="isImporting"
          >
            导入名单文件
          </BaseButton>
          <input
            ref="fileInput"
            type="file"
            class="file-input"
            accept=".xlsx,.xls"
            @change="handleFileImport"
          />
        </div>

        <BaseButton
          variant="green"
          @click="$emit('export-excel')"
          :disabled="!hasNames"
        >
          导出名单文件
        </BaseButton>

        <BaseButton
          variant="blue"
          @click="$emit('import-names')"
        >
          批量导入姓名
        </BaseButton>

        <BaseButton
          variant="purple"
          @click="$emit('load-sample-data')"
        >
          加载示例数据
        </BaseButton>

        <BaseButton
          variant="danger"
          @click="$emit('clear-all-names')"
        >
          清空抽奖名单
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '../ui/BaseButton.vue'

interface Props {
  isImporting?: boolean
  hasNames?: boolean
}

interface Emits {
  (e: 'file-import', file: File): void
  (e: 'export-excel'): void
  (e: 'import-names'): void
  (e: 'load-sample-data'): void
  (e: 'clear-all-names'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const fileInput = ref<HTMLInputElement>()

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileImport = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    emit('file-import', file)
  }
  // 清空文件输入，允许重复选择同一文件
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}
</script>

<style scoped>
.data-operations-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.data-operations-content {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  align-items: center;
}

.file-input-wrapper {
  position: relative;
  overflow: hidden;
}

.file-input {
  position: absolute;
  left: -9999px;
  opacity: 0;
  width: 0;
  height: 0;
}

.file-input-wrapper .btn {
  width: 100%;
}

/* 响应式 */
@media (max-width: 768px) {
  .data-operations-content {
    justify-content: center;
    gap: 0.75rem;
  }

  .file-input-wrapper {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .data-operations-content {
    flex-direction: column;
    align-items: stretch;
  }

  .data-operations-card {
    padding: 1rem;
  }
}
</style>