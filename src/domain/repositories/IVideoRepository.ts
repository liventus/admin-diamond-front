import type { Video } from '../entities/Video'

export type VideoInput = Omit<Video, 'id' | 'createdAt'>

export interface IVideoRepository {
  list(): Promise<Video[]>
  getById(id: string): Promise<Video | null>
  create(input: VideoInput): Promise<Video>
  update(id: string, input: Partial<VideoInput>): Promise<Video>
  remove(id: string): Promise<void>
}
