import { ElMessage } from 'element-plus'

interface MessageOptions {
  duration?: number
  center?: boolean
  onClose?: () => void
}

export function useToast() {
  const showToast = (
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'success',
    options: MessageOptions = {}
  ) => {
    return ElMessage({
      message,
      type,
      duration: options.duration ?? 3000,
      showClose: false,
      plain: true,
      center: options.center ?? false,
      onClose: options.onClose
    })
  }

  // 预定义的便捷方法
  const showSuccess = (message: string, options?: MessageOptions) => {
    return showToast(message, 'success', options)
  }

  const showError = (message: string, options?: MessageOptions) => {
    return showToast(message, 'error', options)
  }

  const showWarning = (message: string, options?: MessageOptions) => {
    return showToast(message, 'warning', options)
  }

  const showInfo = (message: string, options?: MessageOptions) => {
    return showToast(message, 'info', options)
  }

  const closeAll = () => {
    ElMessage.closeAll()
  }

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    closeAll
  }
}