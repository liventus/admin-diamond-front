export interface ExtractedVideoMetadata {
  /** Duración formateada m:ss, ej. "5:32". */
  durationLabel: string
  /** Frame capturado del video como imagen JPEG, para usar de miniatura. */
  thumbnailBlob: Blob
  /** Object URL de esa imagen, lista para pintarla en un <img> de preview. */
  thumbnailPreviewUrl: string
}

function formatDuration(totalSeconds: number): string {
  const total = Math.round(totalSeconds)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/**
 * Lee un archivo de video en el navegador (sin subirlo) para sacar su
 * duración y un frame como miniatura. Requiere que el navegador pueda
 * decodificar el códec del archivo (mp4/H.264, webm, mov suelen andar bien;
 * formatos viejos como .wmv/.avi normalmente NO los reproduce ningún
 * navegador, así que esto va a fallar para esos — quien llama debe manejar
 * el error dejando que el admin siga sin miniatura/duración automáticas).
 */
export function extractVideoMetadata(file: File): Promise<ExtractedVideoMetadata> {
  return new Promise((resolve, reject) => {
    const videoEl = document.createElement('video')
    videoEl.preload = 'metadata'
    videoEl.muted = true
    videoEl.playsInline = true
    const objectUrl = URL.createObjectURL(file)
    videoEl.src = objectUrl

    function cleanup() {
      URL.revokeObjectURL(objectUrl)
      videoEl.removeAttribute('src')
      videoEl.load()
    }

    videoEl.onloadedmetadata = () => {
      // Evita el segundo 0 (suele salir un frame negro/vacío en muchos codecs).
      const seekTo = Number.isFinite(videoEl.duration) ? Math.min(1, videoEl.duration / 2) : 0
      videoEl.currentTime = seekTo
    }

    videoEl.onseeked = () => {
      const canvas = document.createElement('canvas')
      canvas.width = videoEl.videoWidth
      canvas.height = videoEl.videoHeight
      const ctx = canvas.getContext('2d')
      if (!ctx || canvas.width === 0 || canvas.height === 0) {
        cleanup()
        reject(new Error('No se pudo generar la miniatura del video.'))
        return
      }
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (thumbnailBlob) => {
          const durationLabel = formatDuration(videoEl.duration)
          cleanup()
          if (!thumbnailBlob) {
            reject(new Error('No se pudo generar la miniatura del video.'))
            return
          }
          resolve({ durationLabel, thumbnailBlob, thumbnailPreviewUrl: URL.createObjectURL(thumbnailBlob) })
        },
        'image/jpeg',
        0.85,
      )
    }

    videoEl.onerror = () => {
      cleanup()
      reject(new Error('El navegador no pudo leer este video (formato no compatible).'))
    }
  })
}
