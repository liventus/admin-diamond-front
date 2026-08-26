export type VideoLevel = 'principiante' | 'intermedio' | 'avanzado'

export interface Video {
  id: string
  title: string
  description: string
  category: string
  level: VideoLevel
  thumbnailUrl: string
  /** Ruta del archivo dentro del bucket de Firebase Storage (para poder borrarlo luego). */
  storagePath: string
  /** URL de descarga pública del archivo en Firebase Storage — es lo que reproduce el <video>. */
  videoUrl: string
  durationLabel: string
  createdAt: string
}
