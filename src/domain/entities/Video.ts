export type VideoLevel = 'principiante' | 'intermedio' | 'avanzado'

export interface Video {
  id: string
  title: string
  description: string
  category: string
  level: VideoLevel
  thumbnailUrl: string
  /** Bunny.net Stream library ID */
  bunnyLibraryId: string
  /** Bunny.net Stream video GUID */
  bunnyVideoId: string
  durationLabel: string
  createdAt: string
}

/**
 * Bunny.net Stream embed URL builder.
 * Docs: https://docs.bunny.net/docs/stream-embedding-videos
 */
export function buildBunnyEmbedUrl(video: Pick<Video, 'bunnyLibraryId' | 'bunnyVideoId'>): string {
  return `https://iframe.mediadelivery.net/embed/${video.bunnyLibraryId}/${video.bunnyVideoId}?autoplay=false`
}

export function buildBunnyThumbnailUrl(video: Pick<Video, 'bunnyLibraryId' | 'bunnyVideoId'>): string {
  return `https://vz-${video.bunnyLibraryId}.b-cdn.net/${video.bunnyVideoId}/thumbnail.jpg`
}
