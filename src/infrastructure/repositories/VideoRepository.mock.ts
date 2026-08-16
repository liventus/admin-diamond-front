import type { Video } from '../../domain/entities/Video'
import type { IVideoRepository, VideoInput } from '../../domain/repositories/IVideoRepository'
import { delay, generateId, readCollection, STORAGE_KEYS, writeCollection } from '../storage/localStorageClient'

export class VideoRepositoryMock implements IVideoRepository {
  async list(): Promise<Video[]> {
    await delay()
    const videos = readCollection<Video>(STORAGE_KEYS.videos, [])
    return [...videos].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }

  async getById(id: string): Promise<Video | null> {
    await delay(200)
    const videos = readCollection<Video>(STORAGE_KEYS.videos, [])
    return videos.find((v) => v.id === id) ?? null
  }

  async create(input: VideoInput): Promise<Video> {
    await delay()
    const videos = readCollection<Video>(STORAGE_KEYS.videos, [])
    const video: Video = { ...input, id: generateId('video'), createdAt: new Date().toISOString() }
    writeCollection(STORAGE_KEYS.videos, [...videos, video])
    return video
  }

  async update(id: string, input: Partial<VideoInput>): Promise<Video> {
    await delay()
    const videos = readCollection<Video>(STORAGE_KEYS.videos, [])
    let updated: Video | null = null
    const next = videos.map((v) => {
      if (v.id !== id) return v
      updated = { ...v, ...input }
      return updated
    })
    if (!updated) throw new Error('Video no encontrado.')
    writeCollection(STORAGE_KEYS.videos, next)
    return updated
  }

  async remove(id: string): Promise<void> {
    await delay()
    const videos = readCollection<Video>(STORAGE_KEYS.videos, [])
    writeCollection(STORAGE_KEYS.videos, videos.filter((v) => v.id !== id))
  }
}

export const videoRepository = new VideoRepositoryMock()
