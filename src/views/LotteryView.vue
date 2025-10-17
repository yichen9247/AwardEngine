<template>
  <div class="lottery-container">
    <!-- 页面头部 -->
    <AppHeader />

    <main>
      <div class="main-content">
        <!-- 数据操作区域 -->
        <DataOperations
          :is-importing="isImporting"
          :has-names="lotteryStore.names.length > 0"
          @file-import="handleFileImport"
          @export-excel="handleExportExcel"
          @import-names="handleImportNames"
          @load-sample-data="handleLoadSampleData"
          @clear-all-names="handleClearAllNames"
        />

        <!-- 名单管理区域 -->
        <NameList
          :names="lotteryStore.names"
          :drawn-names="lotteryStore.drawnNames"
          @add-name="handleAddName"
          @remove-name="handleRemoveName"
          @import-names="handleImportNames"
          @load-sample-data="handleLoadSampleData"
          @clear-all-names="handleClearAllNames"
        />

        <!-- 抽奖控制区域 -->
        <LotteryControl
          :current-result="currentResult"
          :status-text="statusText"
          :is-drawing="lotteryStore.isDrawing"
          :is-animating="isAnimating"
          :show-winner="showWinner"
          :available-names="lotteryStore.availableNames"
          :recent-winners="recentWinners"
          @start-lottery="handleStartLottery"
          @reset-lottery="handleResetLottery"
        />
      </div>

      <div class="sidebar">
        <!-- 设置区域 -->
        <LotterySettings
          :settings="lotteryStore.settings"
          :total-count="lotteryStore.totalCount"
          :drawn-count="lotteryStore.drawnCount"
          @update:settings="handleSettingsUpdate"
        />

        <!-- 统计信息 -->
        <LotteryStats
          :today-count="lotteryStore.todayCount"
          :unique-count="lotteryStore.uniqueCount"
          :total-count="lotteryStore.totalCount"
          :drawn-count="lotteryStore.drawnCount"
          :lottery-history="lotteryStore.lotteryHistory"
        />

        <!-- 历史记录 -->
        <LotteryHistory
          :history="lotteryStore.lotteryHistory"
          :today-count="lotteryStore.todayCount"
          @clear-history="handleClearHistory"
          @export-history="handleExportHistory"
        />
      </div>
    </main>

    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLotteryStore } from '../stores/lottery'
import { useToast } from '../composables/useToast'
import { useExcel } from '../composables/useExcel'
import { useLottery } from '../composables/useLottery'

// 组件导入
import AppHeader from '../components/common/AppHeader.vue'
import DataOperations from '../components/lottery/DataOperations.vue'
import NameList from '../components/lottery/NameList.vue'
import LotteryControl from '../components/lottery/LotteryControl.vue'
import LotterySettings from '../components/lottery/LotterySettings.vue'
import LotteryStats from '../components/lottery/LotteryStats.vue'
import LotteryHistory from '../components/lottery/LotteryHistory.vue'

// 状态管理
const lotteryStore = useLotteryStore()
const { showSuccess, showError, showWarning, closeAll } = useToast()
const { importFromExcel, exportNamesToExcel, exportFullHistoryToExcel, validateExcelFile } = useExcel()
const lottery = useLottery()

// 本地状态
const isImporting = ref(false)
const currentResult = ref('准备开始')
const statusText = ref('点击开始按钮进行抽奖')
const isAnimating = ref(false)
const showWinner = ref(false)

// 计算属性
const recentWinners = computed(() => {
  return lotteryStore.lotteryHistory
    .slice(0, 5)
    .map(item => item.name)
})

// 名单管理
const handleAddName = (name: string) => {
  if (lotteryStore.addName(name)) {
    showSuccess(`成功添加 ${name}`)
  } else {
    showWarning('该姓名已存在')
  }
}

const handleRemoveName = (index: number) => {
  const name = lotteryStore.names[index]
  lotteryStore.removeName(index)
  showSuccess(`已删除 ${name}`)
}

const handleClearAllNames = () => {
  if (confirm('确定要清空所有名单吗？')) {
    lotteryStore.clearAllNames()
    lottery.resetLottery()
    showSuccess('名单已清空')
  }
}

const handleLoadSampleData = () => {
  lotteryStore.loadSampleData()
  showSuccess('示例数据加载成功')
}

const handleImportNames = () => {
  const input = prompt('请输入姓名，用逗号分隔：')
  if (input) {
    const namesList = input.split(',').map(name => name.trim()).filter(name => name)
    const addedCount = lotteryStore.importNames(namesList)
    showSuccess(`成功导入 ${addedCount} 个姓名`)
  }
}

// Excel 操作
const handleFileImport = async (file: File) => {
  // 验证文件
  const validation = validateExcelFile(file)
  if (!validation.valid) {
    showError(validation.error || '文件验证失败')
    return
  }

  isImporting.value = true
  try {
    const names = await importFromExcel(file)
    if (names.length === 0) {
      showWarning('Excel文件中没有找到有效的姓名数据')
      return
    }

    const addedCount = lotteryStore.importNames(names)
    showSuccess(`Excel导入成功，添加了 ${addedCount} 个姓名`)
  } catch (error) {
    console.error('Excel导入失败:', error)
    showError('Excel导入失败，请检查文件格式')
  } finally {
    isImporting.value = false
  }
}

const handleExportExcel = () => {
  if (lotteryStore.names.length === 0) {
    showWarning('没有数据可导出')
    return
  }

  const result = exportNamesToExcel(lotteryStore.names, lotteryStore.drawnNames)
  if (result.success) {
    showSuccess('名单导出成功')
  } else {
    showError(result.error || '导出失败')
  }
}

const handleExportHistory = () => {
  if (lotteryStore.lotteryHistory.length === 0) {
    showWarning('没有历史记录可导出')
    return
  }

  try {
    const result = exportFullHistoryToExcel(
      lotteryStore.names,
      lotteryStore.drawnNames,
      lotteryStore.lotteryHistory
    )
    if (result.fileName) {
      showSuccess('历史记录导出成功')
    }
  } catch (error) {
    console.error('导出失败:', error)
    showError('导出失败')
  }
}

// 抽奖操作
const handleStartLottery = async () => {
  if (lotteryStore.isDrawing) return

  const { drawCount, interval, removeAfterDraw, allowDuplicate } = lotteryStore.settings

  // 验证可抽取的姓名
  const availableNames = allowDuplicate
    ? lotteryStore.names
    : lotteryStore.names.filter(name => !lotteryStore.drawnNames.includes(name))

  if (availableNames.length === 0) {
    showError('没有可抽取的姓名！')
    return
  }

  if (!allowDuplicate && drawCount > availableNames.length) {
    showError(`当前剩余 ${availableNames.length} 个未抽取姓名，最多只能抽 ${availableNames.length} 个`)
    return
  }

  // 开始抽奖
  lotteryStore.setIsDrawing(true)
  statusText.value = `正在抽取（共${drawCount}人）...`
  const winners: string[] = []

  try {
    for (let i = 0; i < drawCount; i++) {
      // 获取当前可用的姓名列表
      const currentAvailableNames = allowDuplicate
        ? lotteryStore.names
        : lotteryStore.names.filter(name =>
            !lotteryStore.drawnNames.includes(name) &&
            !winners.includes(name)
          )

      if (currentAvailableNames.length === 0) {
        throw new Error('没有可抽取的姓名了')
      }

      // 执行抽取动画
      isAnimating.value = true
      showWinner.value = false

      let animationCount = 0
      await new Promise<string>((resolve) => {
        const animationInterval = setInterval(() => {
          const randomIndex = Math.floor(Math.random() * currentAvailableNames.length)
          currentResult.value = currentAvailableNames[randomIndex]
          animationCount++

          if (animationCount > 20) {
            clearInterval(animationInterval)

            // 确保获取有效获奖者
            let winner = ''
            if (currentAvailableNames.length > 0) {
              const winnerIndex = Math.floor(Math.random() * currentAvailableNames.length)
              winner = currentAvailableNames[winnerIndex].trim()
            }

            if (winner) {
              winners.push(winner)
              // 播放音效
              try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
                const notes = [523.25, 659.25, 783.99]

                notes.forEach((frequency, index) => {
                  const oscillator = audioContext.createOscillator()
                  const gainNode = audioContext.createGain()

                  oscillator.connect(gainNode)
                  gainNode.connect(audioContext.destination)

                  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + index * 0.1)
                  oscillator.type = 'sine'

                  gainNode.gain.setValueAtTime(0, audioContext.currentTime + index * 0.1)
                  gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + index * 0.1 + 0.1)
                  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.1 + 1)

                  oscillator.start(audioContext.currentTime + index * 0.1)
                  oscillator.stop(audioContext.currentTime + index * 0.1 + 1)
                })
              } catch (e) {
                console.log('音效播放失败：', e)
              }

              // 处理获奖者逻辑
              if (removeAfterDraw && !allowDuplicate) {
                lotteryStore.drawnNames.push(winner)
              }
              lotteryStore.addToHistory(winner)
            }

            isAnimating.value = false
            showWinner.value = !!winner
            currentResult.value = winner || '未抽取到'

            // 关闭所有消息提示
            closeAll()

            resolve(winner)
          }
        }, 100)
      })

      // 如果不是最后一次抽取，等待间隔时间
      if (i < drawCount - 1 && interval > 0) {
        await new Promise(resolve => setTimeout(resolve, interval * 1000))
      }
    }

    // 抽奖完成
    const winnerText = winners.join('、')
    statusText.value = `抽取完成，中奖者：${winnerText}`

  } catch (error) {
    console.error('抽奖失败:', error)
    const errorMessage = error instanceof Error ? error.message : '抽奖失败，请重试'
    showError(errorMessage)
    statusText.value = '抽奖过程中出现错误'
  } finally {
    lotteryStore.setIsDrawing(false)
    isAnimating.value = false
  }
}

const handleResetLottery = () => {
  if (confirm('确定要重置系统吗？这将清空所有抽奖记录但保留名单。')) {
    lotteryStore.resetLottery()
    currentResult.value = '准备开始'
    statusText.value = '点击开始按钮进行抽奖'
    showSuccess('系统已重置')
  }
}

// 设置更新
const handleSettingsUpdate = (settings: any) => {
  lotteryStore.updateSettings(settings)
}

// 历史记录操作
const handleClearHistory = () => {
  if (confirm('确定要清空历史记录吗？')) {
    lotteryStore.clearHistory()
    showSuccess('历史记录已清空')
  }
}


// 生命周期
onMounted(() => {
  lotteryStore.loadFromLocal()
  if (lotteryStore.names.length === 0) {
    handleLoadSampleData()
  }
})
</script>

<style scoped>
.lottery-container {
  min-height: 100vh;
  background: #f5f7fa;
}

main {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}


/* 响应式 */
@media (max-width: 1024px) {
  main {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
  }
}

@media (max-width: 768px) {
  main {
    padding: 0 10px;
    margin: 1rem auto;
  }

  .main-content {
    gap: 1rem;
  }

  .sidebar {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

/* 动画 */
.fade-in {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>