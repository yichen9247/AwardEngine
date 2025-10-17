import * as XLSX from 'xlsx'

export interface ExcelDataRow {
  [key: string]: any
}

export function useExcel() {
  // 从 Excel 文件导入数据
  const importFromExcel = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: 'array' })

          // 获取第一个工作表
          const firstSheetName = workbook.SheetNames[0]
          const firstSheet = workbook.Sheets[firstSheetName]

          // 转换为 JSON 数据
          const jsonData = XLSX.utils.sheet_to_json(firstSheet) as ExcelDataRow[]

          // 提取姓名列
          const names = extractNamesFromExcelData(jsonData)

          resolve(names)
        } catch (error) {
          console.error('Excel导入失败:', error)
          reject(new Error('Excel文件解析失败，请检查文件格式'))
        }
      }

      reader.onerror = () => {
        reject(new Error('文件读取失败'))
      }

      reader.readAsArrayBuffer(file)
    })
  }

  // 从 Excel 数据中提取姓名
  const extractNamesFromExcelData = (data: ExcelDataRow[]): string[] => {
    const names: string[] = []

    data.forEach((row) => {
      // 尝试多种可能的列名
      const possibleNameKeys = [
        '姓名',
        'name',
        'Name',
        'NAME',
        '参与者',
        'participant',
        '用户',
        'user'
      ]

      let name = ''

      // 优先使用已知列名
      for (const key of possibleNameKeys) {
        if (row[key] && typeof row[key] === 'string') {
          name = row[key].trim()
          break
        }
      }

      // 如果没找到已知列名，使用第一列
      if (!name && Object.keys(row).length > 0) {
        const firstKey = Object.keys(row)[0]
        const firstValue = row[firstKey]
        if (firstValue && typeof firstValue === 'string') {
          name = firstValue.trim()
        } else if (firstValue && typeof firstValue === 'number') {
          name = firstValue.toString().trim()
        }
      }

      // 如果找到了有效姓名，添加到列表
      if (name && name.length > 0) {
        names.push(name)
      }
    })

    return names
  }

  // 导出数据到 Excel
  const exportToExcel = (
    data: any[],
    fileName: string,
    sheetName: string = 'Sheet1'
  ) => {
    try {
      // 创建工作表
      const ws = XLSX.utils.json_to_sheet(data)

      // 创建工作簿
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, sheetName)

      // 生成文件名
      const timestamp = new Date().toISOString().split('T')[0]
      const fullFileName = `${fileName}_${timestamp}.xlsx`

      // 下载文件
      XLSX.writeFile(wb, fullFileName)

      return { success: true, fileName: fullFileName }
    } catch (error) {
      console.error('Excel导出失败:', error)
      return { success: false, error: 'Excel导出失败' }
    }
  }

  // 导出名单到 Excel
  const exportNamesToExcel = (names: string[], drawnNames: string[]) => {
    const data = names.map((name, index) => ({
      '序号': index + 1,
      '姓名': name,
      '状态': drawnNames.includes(name) ? '已抽取' : '未抽取'
    }))

    return exportToExcel(data, '抽奖名单', '参与名单')
  }

  // 导出完整记录到 Excel
  const exportFullHistoryToExcel = (
    names: string[],
    drawnNames: string[],
    history: { name: string; time: string }[]
  ) => {
    const wb = XLSX.utils.book_new()

    // 名单工作表
    const namesData = names.map((name, index) => ({
      '序号': index + 1,
      '姓名': name,
      '状态': drawnNames.includes(name) ? '已抽取' : '未抽取'
    }))
    const namesWs = XLSX.utils.json_to_sheet(namesData)
    XLSX.utils.book_append_sheet(wb, namesWs, '参与名单')

    // 历史记录工作表
    if (history.length > 0) {
      const historyData = history.map((item, index) => ({
        '序号': index + 1,
        '获奖者': item.name,
        '抽奖时间': new Date(item.time).toLocaleString('zh-CN')
      }))
      const historyWs = XLSX.utils.json_to_sheet(historyData)
      XLSX.utils.book_append_sheet(wb, historyWs, '抽奖记录')
    }

    // 统计信息工作表
    const today = new Date().toDateString()
    const todayHistory = history.filter(item =>
      new Date(item.time).toDateString() === today
    )
    const uniqueWinners = new Set(history.map(item => item.name)).size

    const statsData = [{
      '总人数': names.length,
      '已抽取': drawnNames.length,
      '剩余人数': names.length - drawnNames.length,
      '今日抽取': todayHistory.length,
      '不同获奖者': uniqueWinners,
      '导出时间': new Date().toLocaleString('zh-CN')
    }]
    const statsWs = XLSX.utils.json_to_sheet(statsData)
    XLSX.utils.book_append_sheet(wb, statsWs, '统计信息')

    // 下载文件
    const timestamp = new Date().toISOString().split('T')[0]
    const fileName = `抽奖完整记录_${timestamp}.xlsx`
    XLSX.writeFile(wb, fileName)

    return { success: true, fileName }
  }

  // 验证 Excel 文件
  const validateExcelFile = (file: File): { valid: boolean; error?: string } => {
    // 检查文件大小（最大10MB）
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return {
        valid: false,
        error: '文件大小不能超过10MB'
      }
    }

    // 检查文件类型
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ]
    const allowedExtensions = ['.xlsx', '.xls']

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!allowedExtensions.includes(fileExtension)) {
      return {
        valid: false,
        error: '仅支持 .xlsx 和 .xls 格式的Excel文件'
      }
    }

    return { valid: true }
  }

  return {
    importFromExcel,
    exportToExcel,
    exportNamesToExcel,
    exportFullHistoryToExcel,
    validateExcelFile,
    extractNamesFromExcelData
  }
}