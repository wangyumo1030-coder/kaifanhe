import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

export async function exportBackupFile(content: string, filename: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const saved = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    })
    await Share.share({
      title: '开饭盒备份',
      text: '这是开饭盒的本地备份文件。',
      url: saved.uri,
      dialogTitle: '保存或分享备份',
    })
    return
  }

  const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function backupFilename(): string {
  const stamp = new Date().toISOString().slice(0, 10)
  return `开饭盒备份-${stamp}.json`
}
