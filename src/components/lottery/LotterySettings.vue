<template>
  <section class="settings-section fade-in">
    <div class="section-header">
      <h3 class="section-title">⚙️ 抽奖设置</h3>
    </div>

    <div class="settings-grid">
      <div class="setting-group">
        <label class="setting-label" for="drawCount">抽取人数</label>
        <BaseInput
          id="drawCount"
          type="number"
          v-model="localSettings.drawCount"
          min="1"
          @change="handleSettingChange"
        />
      </div>

      <div class="setting-group">
        <label class="setting-label" for="interval">抽奖间隔</label>
        <BaseInput
          id="interval"
          type="number"
          v-model="localSettings.interval"
          min="0.5"
          step="0.5"
          @change="handleSettingChange"
        />
      </div>

      <!-- <div class="setting-group">
        <div class="checkbox-row">
          <label class="setting-label">
            <input
              type="checkbox"
              v-model="localSettings.removeAfterDraw"
              @change="handleSettingChange"
            />
            抽取后移除
          </label>
          <label class="setting-label">
            <input
              type="checkbox"
              v-model="localSettings.allowDuplicate"
              @change="handleSettingChange"
            />
            允许重复
          </label>
        </div>
      </div> -->
    </div>

    <!-- <div class="settings-info">
      <div class="info-item">
        <span class="info-label">抽取人数</span>
        <span class="info-value">{{ availableCount }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">当前状态</span>
        <span class="info-value" :class="statusClass">{{ statusText }}</span>
      </div>
    </div> -->
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseInput from '../ui/BaseInput.vue'

interface LotterySettings {
  drawCount: number
  interval: number
  removeAfterDraw: boolean
  allowDuplicate: boolean
}

interface Props {
  settings: LotterySettings
  totalCount: number
  drawnCount: number
}

interface Emits {
  (e: 'update:settings', settings: LotterySettings): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const localSettings = ref({ ...props.settings })

// 监听外部设置变化
watch(() => props.settings, (newSettings) => {
  localSettings.value = { ...newSettings }
}, { deep: true })

const availableCount = computed(() => {
  if (localSettings.value.allowDuplicate) {
    return props.totalCount
  }
  return props.totalCount - props.drawnCount
})

const statusText = computed(() => {
  if (props.totalCount === 0) {
    return '无参与名单'
  }
  if (availableCount.value === 0) {
    return '无可抽取人员'
  }
  if (localSettings.value.allowDuplicate) {
    return '允许重复抽奖'
  }
  if (localSettings.value.drawCount > availableCount.value) {
    return `人数不足 (最多${availableCount.value}人)`
  }
  return '可以开始抽奖'
})

const statusClass = computed(() => {
  if (props.totalCount === 0 || availableCount.value === 0) {
    return 'status-error'
  }
  if (localSettings.value.drawCount > availableCount.value) {
    return 'status-warning'
  }
  return 'status-success'
})

const handleSettingChange = () => {
  emit('update:settings', { ...localSettings.value })
}
</script>

<style scoped>
.settings-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #ecf0f1;
  flex-wrap: wrap;
  gap: 1rem;
}

.section-title {
  font-weight: 600;
  color: #2c3e50;
  font-size: 1.3rem;
}

.settings-grid {
  gap: 1rem;
  display: grid;
  margin-bottom: 5px;
}

.setting-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #2c3e50;
  font-size: 0.9rem;
  cursor: pointer;
}

.setting-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-row {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.settings-info {
  padding-top: 1rem;
  border-top: 1px solid #ecf0f1;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  color: #7f8c8d;
}

.info-value {
  font-weight: 500;
}

.status-success {
  color: #27ae60;
}

.status-warning {
  color: #f39c12;
}

.status-error {
  color: #e74c3c;
}

/* 响应式 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 480px) {
  .settings-section {
    padding: 1rem;
  }

  .section-title {
    font-size: 1rem;
  }

  .setting-label {
    font-size: 0.85rem;
  }

  .info-item {
    font-size: 0.8rem;
  }
}
</style>