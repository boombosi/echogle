type StopPlayback = () => void

interface ActivePlayback {
  ownerId: string
  stop: StopPlayback
}

let activePlayback: ActivePlayback | null = null

/**
 * 激活独占播放权限。
 * 若已有其他音频正在播放，会先停止旧音频，再登记当前音频。
 */
export function activateExclusivePlayback(ownerId: string, stop: StopPlayback): void {
  if (activePlayback && activePlayback.ownerId !== ownerId) {
    try {
      activePlayback.stop()
    } catch (error) {
      console.warn('停止旧音频失败:', error)
    }
  }
  activePlayback = { ownerId, stop }
}

/**
 * 释放独占播放权限，仅允许释放当前持有者，避免误清理其他音频。
 */
export function releaseExclusivePlayback(ownerId: string): void {
  if (!activePlayback) return
  if (activePlayback.ownerId !== ownerId) return
  activePlayback = null
}

/**
 * 停止当前活跃音频，常用于路由切换等全局兜底场景。
 */
export function stopExclusivePlayback(): void {
  if (!activePlayback) return
  const current = activePlayback
  activePlayback = null
  try {
    current.stop()
  } catch (error) {
    console.warn('停止音频失败:', error)
  }
}
