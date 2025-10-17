import { ref, computed } from 'vue'

interface LotterySettings {
  drawCount: number
  interval: number
  removeAfterDraw: boolean
  allowDuplicate: boolean
}

export function useLottery() {
  // 抽奖状态
  const isDrawing = ref(false)
  const isAnimating = ref(false)
  const showWinner = ref(false)
  const currentResult = ref('准备开始')
  const statusText = ref('点击开始按钮进行抽奖')
  const currentWinners = ref<string[]>([])

  // 抽奖动画控制
  const animationPromise = ref<Promise<string> | null>(null)

  // 播放获奖音效
  const playWinSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const notes = [523.25, 659.25, 783.99] // C5, E5, G5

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
  }

  // 执行单个获奖者的抽取动画
  const drawSingleWinner = async (
    availableNames: string[],
    removeAfterDraw: boolean,
    allowDuplicate: boolean,
    alreadyDrawn: string[] = []
  ): Promise<string> => {
    return new Promise((resolve) => {
      isAnimating.value = true
      showWinner.value = false

      let animationCount = 0
      const animationInterval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * availableNames.length)
        currentResult.value = availableNames[randomIndex]
        animationCount++

        if (animationCount > 20) {
          clearInterval(animationInterval)

          // 确保获取有效获奖者
          let winner = ''
          if (availableNames.length > 0) {
            const winnerIndex = Math.floor(Math.random() * availableNames.length)
            winner = availableNames[winnerIndex].trim()
          }

          // 关键：确保winner有效才继续
          if (winner) {
            currentWinners.value.push(winner)
            playWinSound()

            // 如果需要移除且不允许重复，则标记为已抽取
            if (removeAfterDraw && !allowDuplicate) {
              // 这个逻辑由调用方处理，因为需要操作store
            }
          }

          isAnimating.value = false
          showWinner.value = !!winner
          currentResult.value = winner || '未抽取到'

          resolve(winner)
        }
      }, 100)
    })
  }

  // 开始抽奖流程
  const startLottery = async (
    settings: LotterySettings,
    allNames: string[],
    drawnNames: string[],
    onWinnerDrawn: (winner: string) => void
  ): Promise<string[]> => {
    if (isDrawing.value) {
      return []
    }

    const { drawCount, interval, removeAfterDraw, allowDuplicate } = settings

    // 验证可抽取的姓名
    const availableNames = allowDuplicate
      ? allNames
      : allNames.filter(name => !drawnNames.includes(name))

    if (availableNames.length === 0) {
      throw new Error('没有可抽取的姓名！')
    }

    if (!allowDuplicate && drawCount > availableNames.length) {
      throw new Error(`当前剩余 ${availableNames.length} 个未抽取姓名，最多只能抽 ${availableNames.length} 个`)
    }

    // 开始抽奖
    isDrawing.value = true
    statusText.value = `正在抽取（共${drawCount}人）...`
    currentWinners.value = [] // 重置当前获奖者列表

    try {
      for (let i = 0; i < drawCount; i++) {
        // 获取当前可用的姓名列表
        const currentAvailableNames = allowDuplicate
          ? allNames
          : allNames.filter(name =>
              !drawnNames.includes(name) &&
              !currentWinners.value.includes(name)
            )

        if (currentAvailableNames.length === 0) {
          throw new Error('没有可抽取的姓名了')
        }

        // 执行抽取动画
        const winner = await drawSingleWinner(
          currentAvailableNames,
          removeAfterDraw,
          allowDuplicate,
          currentWinners.value
        )

        if (winner) {
          // 通知外部处理获奖者逻辑
          onWinnerDrawn(winner)
        }

        // 如果不是最后一次抽取，等待间隔时间
        if (i < drawCount - 1 && interval > 0) {
          await new Promise(resolve => setTimeout(resolve, interval * 1000))

          // 重置动画状态，为下一次抽取做准备
          isAnimating.value = true
          showWinner.value = false
        }
      }

      // 抽奖完成
      const finalWinners = currentWinners.value.filter(winner => winner.trim())
      const winnerText = finalWinners.join('、')

      statusText.value = `抽取完成，中奖者：${winnerText}`

      return finalWinners

    } catch (error) {
      console.error('抽奖过程出错:', error)
      throw error
    } finally {
      isDrawing.value = false
      isAnimating.value = false
    }
  }

  // 重置抽奖状态
  const resetLottery = () => {
    isDrawing.value = false
    isAnimating.value = false
    showWinner.value = false
    currentResult.value = '准备开始'
    statusText.value = '点击开始按钮进行抽奖'
    currentWinners.value = []
  }

  // 更新状态文本
  const updateStatusText = (text: string) => {
    statusText.value = text
  }

  // 更新结果显示
  const updateResult = (result: string) => {
    currentResult.value = result
  }

  // 计算属性
  const canStartLottery = computed(() => {
    return !isDrawing.value && !isAnimating.value
  })

  return {
    // 状态
    isDrawing,
    isAnimating,
    showWinner,
    currentResult,
    statusText,
    currentWinners,

    // 计算属性
    canStartLottery,

    // 方法
    startLottery,
    drawSingleWinner,
    resetLottery,
    playWinSound,
    updateStatusText,
    updateResult
  }
}