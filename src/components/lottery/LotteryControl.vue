<template>
  <section class="lottery-section fade-in">
    <div class="section-header">
      <h2 class="section-title">🎯 抽奖控制</h2>
    </div>

    <div class="lottery-display">
      <div
        class="lottery-result"
        :class="{
          drawing: isAnimating,
          winner: showWinner
        }"
      >
        {{ currentResult }}
      </div>
      <div class="lottery-status">{{ statusText }}</div>
    </div>

    <div class="lottery-controls">
      <BaseButton
        class="btn-lottery btn-start"
        variant="success"
        size="lg"
        :loading="isDrawing"
        :disabled="!canStartLottery"
        @click="$emit('start-lottery')"
      >
        {{ isDrawing ? '抽奖中...' : '开始抽奖' }}
      </BaseButton>

      <BaseButton
        class="btn-lottery btn-reset"
        variant="danger"
        size="lg"
        @click="$emit('reset-lottery')"
      >
        重置系统
      </BaseButton>
    </div>

    </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../ui/BaseButton.vue'

interface Props {
  currentResult: string
  statusText: string
  isDrawing: boolean
  isAnimating: boolean
  showWinner: boolean
  availableNames: string[]
}

interface Emits {
  (e: 'start-lottery'): void
  (e: 'reset-lottery'): void
}

const props = defineProps<Props>()
defineEmits<Emits>()

const canStartLottery = computed(() => {
  return props.availableNames.length > 0 && !props.isDrawing
})
</script>

<style scoped>
.lottery-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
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

.lottery-display {
  margin: 2rem 0;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
  min-height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transform-style: preserve-3d;
  perspective: 1000px;
  position: relative;
  overflow: hidden;
}

.lottery-display::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transform: rotate(45deg);
  animation: shine 3s infinite;
}

@keyframes shine {
  0% {
    transform: translateX(-100%) translateY(-100%) rotate(45deg);
  }
  100% {
    transform: translateX(100%) translateY(100%) rotate(45deg);
  }
}

.lottery-result {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.lottery-result.drawing {
  animation: result-flip 0.3s ease-in-out infinite;
}

@keyframes result-flip {
  0% {
    transform: rotateY(0deg) scale(1);
  }
  50% {
    transform: rotateY(180deg) scale(1.1);
  }
  100% {
    transform: rotateY(360deg) scale(1);
  }
}

.lottery-result.winner {
  animation: winner-reveal 1s ease-out;
  transform: rotateY(360deg) scale(1.2);
}

@keyframes winner-reveal {
  0% {
    transform: rotateY(0deg) scale(0.8) translateZ(-100px);
    opacity: 0;
  }
  50% {
    transform: rotateY(180deg) scale(1.1) translateZ(50px);
    opacity: 1;
  }
  100% {
    transform: rotateY(360deg) scale(1.2) translateZ(0);
    opacity: 1;
  }
}

.lottery-status {
  font-size: 1.1rem;
  opacity: 0.9;
}

.lottery-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-lottery {
  padding: 15px 40px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 50px;
  text-transform: uppercase;
  letter-spacing: 1px;
  min-width: 160px;
}


/* 响应式 */
@media (max-width: 768px) {
  .lottery-section {
    padding: 1.5rem;
  }

  .lottery-display {
    padding: 1.5rem;
    margin: 1.5rem 0;
  }

  .lottery-result {
    font-size: 1.8rem;
  }

  .lottery-controls {
    flex-direction: column;
    align-items: center;
  }

  .btn-lottery {
    width: 100%;
    max-width: 300px;
  }
}

@media (max-width: 480px) {
  .lottery-section {
    padding: 1rem;
  }

  .lottery-display {
    padding: 1rem;
    min-height: 120px;
  }

  .lottery-result {
    font-size: 1.5rem;
    min-height: 60px;
  }

  .btn-lottery {
    padding: 12px 30px;
    font-size: 1rem;
  }

  .section-title {
    font-size: 1rem;
  }
}
</style>