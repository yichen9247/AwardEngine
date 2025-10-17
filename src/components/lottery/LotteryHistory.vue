<template>
  <section class="history-section fade-in">
    <div class="section-header">
      <h3 class="section-title">📜 抽奖记录</h3>
    </div>

    <div class="history-list">
      <div v-if="!hasHistory" class="empty-state">
        <div class="empty-icon">📝</div>
        <div class="empty-text">暂无抽奖记录</div>
        <div class="empty-subtext">开始抽奖后将显示历史记录</div>
      </div>

      <div v-else class="history-items">
        <div
          v-for="(item, index) in displayHistory"
          :key="`${item.name}-${item.time}-${index}`"
          class="history-item"
          :style="{ animationDelay: `${index * 50}ms` }"
        >
          <div class="history-content">
            <div class="history-name">{{ item.name }}</div>
            <div class="history-time">
              <span class="time-text">{{ formatTime(new Date(item.time)) }}</span>
              <span class="time-date">{{ formatDate(new Date(item.time)) }}</span>
            </div>
          </div>
          <div class="history-index">#{{ history.length - index }}</div>
        </div>

        <div v-if="hasMoreHistory" class="load-more">
          <BaseButton
            variant="secondary"
            size="sm"
            @click="showAllHistory = !showAllHistory"
          >
            {{ showAllHistory ? '收起' : `查看更多 (还有${history.length - displayLimit}条)` }}
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- <div v-if="hasHistory" class="history-summary">
      <div class="summary-item">
        <span class="summary-label">今日抽奖:</span>
        <span class="summary-value">{{ todayCount }}次</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">总抽奖次数:</span>
        <span class="summary-value">{{ history.length }}次</span>
      </div>
    </div> -->
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseButton from '../ui/BaseButton.vue'

interface LotteryHistoryItem {
  name: string
  time: string
}

interface Props {
  history: LotteryHistoryItem[]
  todayCount: number
}

interface Emits {
  (e: 'clear-history'): void
  (e: 'export-history'): void
}

const props = defineProps<Props>()
defineEmits<Emits>()

const showAllHistory = ref(false)
const displayLimit = 20

const hasHistory = computed(() => props.history.length > 0)

const displayHistory = computed(() => {
  if (showAllHistory.value) {
    return props.history
  }
  return props.history.slice(0, displayLimit)
})

const hasMoreHistory = computed(() => {
  return props.history.length > displayLimit
})

const formatTime = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)} 分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)} 小时前`
  } else {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

const formatDate = (date: Date) => {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return '今天'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return '昨天'
  } else {
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric'
    })
  }
}
</script>

<style scoped>
.history-section {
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


.history-list {
  padding: 1rem;
  height: 300px;
  overflow-y: auto;
  border-radius: 8px;
  background: #fafbfc;
  border: 1px solid #ecf0f1;
}

.empty-state {
  color: #95a5a6;
  text-align: center;
  padding: 3rem 2rem;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-text {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.empty-subtext {
  font-size: 0.9rem;
  opacity: 0.8;
}

.history-items {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.history-item {
  display: flex;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  border: 1px solid #e1e8ed;
  animation: slideInLeft 0.5s ease-out both;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.history-content {
  flex: 1;
  min-width: 0;
}

.history-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 2px;
}

.history-time {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: #7f8c8d;
}

.time-text {
  font-weight: 500;
}

.time-date {
  opacity: 0.8;
}

.history-index {
  background: #3498db;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  margin-left: 8px;
  flex-shrink: 0;
}

.load-more {
  text-align: center;
  padding: 1rem;
  border-top: 1px solid #ecf0f1;
  margin-top: 0.5rem;
}

.history-summary {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #ecf0f1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
}

.summary-label {
  color: #7f8c8d;
}

.summary-value {
  font-weight: 500;
  color: #2c3e50;
}

/* 滚动条样式 */
.history-list::-webkit-scrollbar {
  width: 6px;
}

.history-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.history-list::-webkit-scrollbar-thumb {
  background: #bdc3c7;
  border-radius: 3px;
}

.history-list::-webkit-scrollbar-thumb:hover {
  background: #95a5a6;
}

/* 响应式 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: stretch;
  }

  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .history-index {
    align-self: flex-end;
    margin-left: 0;
  }

  .history-summary {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .history-section {
    padding: 1rem;
  }

  .history-list {
    padding: 0.75rem;
  }

  .history-item {
    padding: 10px;
    font-size: 0.85rem;
  }

  .section-title {
    font-size: 1rem;
  }
}
</style>