import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface LotteryHistoryItem {
  name: string
  time: string
}

export interface LotterySettings {
  drawCount: number
  interval: number
  removeAfterDraw: boolean
  allowDuplicate: boolean
}

export const useLotteryStore = defineStore('lottery', () => {
  // 状态
  const names = ref<string[]>([])
  const drawnNames = ref<string[]>([])
  const lotteryHistory = ref<LotteryHistoryItem[]>([])
  const isDrawing = ref(false)

  const settings = ref<LotterySettings>({
    drawCount: 1,
    interval: 2,
    removeAfterDraw: true,
    allowDuplicate: false
  })

  // 计算属性
  const totalCount = computed(() => names.value.length)
  const remainingCount = computed(() => names.value.length - drawnNames.value.length)
  const drawnCount = computed(() => drawnNames.value.length)

  const todayCount = computed(() => {
    const today = new Date().toDateString()
    return lotteryHistory.value.filter(item =>
      new Date(item.time).toDateString() === today
    ).length
  })

  const uniqueCount = computed(() => {
    return new Set(lotteryHistory.value.map(item => item.name)).size
  })

  const availableNames = computed(() => {
    return settings.value.allowDuplicate
      ? names.value
      : names.value.filter(name => !drawnNames.value.includes(name))
  })

  // 方法
  const addName = (name: string) => {
    if (name && !names.value.includes(name)) {
      names.value.push(name)
      saveToLocal()
      return true
    }
    return false
  }

  const removeName = (index: number) => {
    const name = names.value[index]
    names.value.splice(index, 1)
    const nameIndex = drawnNames.value.indexOf(name)
    if (nameIndex > -1) {
      drawnNames.value.splice(nameIndex, 1)
    }
    saveToLocal()
  }

  const clearAllNames = () => {
    names.value = []
    drawnNames.value = []
    saveToLocal()
  }

  const loadSampleData = () => {
    const sampleNames = [
      "张伟", "王芳", "李强", "刘敏", "陈杰", "杨丽", "赵磊", "黄娟", "周勇", "吴秀英",
      "徐明", "孙红", "马超", "朱晓梅", "胡军", "郭艳", "何平", "高波", "林婷", "罗强",
      "郑华", "梁宇", "谢丽", "宋明", "唐莉", "韩冰", "冯华", "于强", "董鹏", "萧山",
      "程琳", "曹阳", "袁杰", "邓丽", "许明", "傅强", "沈芳", "曾华", "彭宇", "吕琳",
      "苏明", "潘杰", "葛华", "丁丽", "魏强", "薛宇", "颜敏", "段明", "雷华", "贺杰",
      "倪琳", "汤明", "滕华", "殷宇", "罗丽", "毕强", "郝华", "邬敏", "安明", "常丽",
      "乐强", "于宇", "时敏", "傅杰", "皮华", "齐琳", "伍明", "余强", "元敏", "计华",
      "伏明", "艾丽", "闻强", "欧阳宇", "耿敏", "舒华", "习明", "宰琳", "卓宇", "季敏",
      "强华", "欧琳", "佐明", "伟能", "普敏", "兰杰", "轩华", "习宇", "仲敏", "云杰",
      "黎华", "鲜琳", "朗明", "别敏", "庄强", "惠琳", "瞿宇", "银华", "农敏", "松杰"
    ]
    names.value = [...sampleNames]
    drawnNames.value = []
    saveToLocal()
  }

  const importNames = (namesList: string[]) => {
    let addedCount = 0
    namesList.forEach(name => {
      if (!names.value.includes(name)) {
        names.value.push(name)
        addedCount++
      }
    })
    saveToLocal()
    return addedCount
  }

  const addToHistory = (name: string) => {
    const historyItem: LotteryHistoryItem = {
      name,
      time: new Date().toISOString()
    }
    lotteryHistory.value.unshift(historyItem)
    saveToLocal()
  }

  const updateSettings = (newSettings: Partial<LotterySettings>) => {
    settings.value = { ...settings.value, ...newSettings }
    saveToLocal()
  }

  const resetLottery = () => {
    drawnNames.value = []
    lotteryHistory.value = []
    localStorage.removeItem('lotteryData')
  }

  const clearHistory = () => {
    lotteryHistory.value = []
    saveToLocal()
  }

  const saveToLocal = () => {
    const data = {
      names: names.value,
      drawnNames: drawnNames.value,
      history: lotteryHistory.value,
      settings: settings.value
    }
    localStorage.setItem('lotteryData', JSON.stringify(data))
  }

  const loadFromLocal = () => {
    const dataStr = localStorage.getItem('lotteryData')
    if (dataStr) {
      try {
        const data = JSON.parse(dataStr)
        names.value = data.names || []
        drawnNames.value = data.drawnNames || []
        lotteryHistory.value = data.history || []
        settings.value = { ...settings.value, ...data.settings }
      } catch (e) {
        console.error('加载数据失败:', e)
      }
    }
  }

  const setIsDrawing = (drawing: boolean) => {
    isDrawing.value = drawing
  }

  return {
    // 状态
    names,
    drawnNames,
    lotteryHistory,
    isDrawing,
    settings,

    // 计算属性
    totalCount,
    remainingCount,
    drawnCount,
    todayCount,
    uniqueCount,
    availableNames,

    // 方法
    addName,
    removeName,
    clearAllNames,
    loadSampleData,
    importNames,
    addToHistory,
    updateSettings,
    resetLottery,
    clearHistory,
    saveToLocal,
    loadFromLocal,
    setIsDrawing
  }
})