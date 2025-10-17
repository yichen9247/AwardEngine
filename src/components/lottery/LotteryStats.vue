<template>
  <section class="stats-section fade-in">
    <div class="section-header">
      <h3 class="section-title">📈 统计信息</h3>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-card-value">{{ todayCount }}</div>
        <div class="stat-card-label">今日抽取</div>
      </div>

      <div class="stat-card">
        <div class="stat-card-value">{{ uniqueCount }}</div>
        <div class="stat-card-label">不同获奖者</div>
      </div>

      <div class="stat-card">
        <div class="stat-card-value">{{ totalCount }}</div>
        <div class="stat-card-label">参与总人数</div>
      </div>

      <div class="stat-card">
        <div class="stat-card-value">{{ drawnCount }}</div>
        <div class="stat-card-label">已抽取人数</div>
      </div>
    </div>

    <!-- <div v-if="lotteryHistory.length > 0" class="additional-stats">
      <div class="stat-row">
        <span class="stat-label">抽取概率</span>
        <span class="stat-value">{{ drawRate }}%</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">抽奖次数</span>
        <span class="stat-value">{{ lotteryHistory.length }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">最近抽奖</span>
        <span class="stat-value">{{ lastDrawTime }}</span>
      </div>
    </div> -->
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface LotteryHistoryItem {
  name: string
  time: string
}

interface Props {
  todayCount: number
  uniqueCount: number
  totalCount: number
  drawnCount: number
  lotteryHistory: LotteryHistoryItem[]
}

const props = defineProps<Props>()

const drawRate = computed(() => {
  if (props.totalCount === 0) return 0
  return Math.round((props.drawnCount / props.totalCount) * 100)
})

const lastDrawTime = computed(() => {
  if (props.lotteryHistory.length === 0) return '暂无记录'

  const lastDraw = props.lotteryHistory[0]
  const drawTime = new Date(lastDraw.time)
  const now = new Date()
  const diffMs = now.getTime() - drawTime.getTime()

  if (diffMs < 60000) {
    return '刚刚'
  } else if (diffMs < 3600000) {
    return `${Math.floor(diffMs / 60000)} 分钟前`
  } else if (diffMs < 86400000) {
    return `${Math.floor(diffMs / 3600000)} 小时前`
  } else {
    return drawTime.toLocaleDateString()
  }
})
</script>

<style scoped>
.stats-section {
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
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c3e50;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-card {
  cursor: pointer;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.stat-card:hover {
  border-color: #3498db;
}

.stat-card-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #3498db;
  margin-bottom: 0.25rem;
}

.stat-card-label {
  font-size: 0.8rem;
  color: #7f8c8d;
  line-height: 1.2;
}

.additional-stats {
  padding-top: 1rem;
  border-top: 1px solid #ecf0f1;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.stat-row:last-child {
  margin-bottom: 0;
}

.stat-label {
  color: #7f8c8d;
}

.stat-value {
  font-weight: 500;
  color: #2c3e50;
}

/* 响应式 */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .stat-card {
    padding: 0.75rem;
  }

  .stat-card-value {
    font-size: 1.3rem;
  }

  .stat-icon {
    font-size: 1.3rem;
  }
}

@media (max-width: 480px) {
  .stats-section {
    padding: 1rem;
  }

  .section-title {
    font-size: 1rem;
  }

  .stat-card {
    padding: 0.6rem;
  }

  .stat-card-value {
    font-size: 1.2rem;
  }

  .stat-card-label {
    font-size: 0.75rem;
  }

  .stat-row {
    font-size: 0.8rem;
  }
}

/* 动画效果 */
.stats-section {
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 数值变化动画 */
.stat-card-value {
  transition: all 0.3s ease;
}

.stat-card-value:not(:empty) {
  animation: countUp 0.5s ease-out;
}

@keyframes countUp {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>