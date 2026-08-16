import { Link } from 'react-router-dom'
import { Lock, PlayCircle } from 'lucide-react'
import type { Video } from '../../domain/entities/Video'
import { Badge } from './ui/Badge'

const levelTone: Record<Video['level'], 'success' | 'warning' | 'danger'> = {
  principiante: 'success',
  intermedio: 'warning',
  avanzado: 'danger',
}

export function VideoCard({ video, locked }: { video: Video; locked?: boolean }) {
  const content = (
    <div className="diamond-card group overflow-hidden transition-transform hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-video w-full overflow-hidden bg-diamond-surface2">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          {locked ? <Lock className="h-10 w-10 text-white" /> : <PlayCircle className="h-12 w-12 text-white" />}
        </div>
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
          {video.durationLabel}
        </span>
        {locked && (
          <div className="absolute left-2 top-2">
            <Badge tone="warning">
              <Lock className="h-3 w-3" /> Requiere plan
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone={levelTone[video.level]}>{video.level}</Badge>
          <Badge>{video.category}</Badge>
        </div>
        <h3 className="line-clamp-1 font-semibold text-diamond-white">{video.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-diamond-silver/70">{video.description}</p>
      </div>
    </div>
  )

  if (locked) return content
  return <Link to={`/app/videos/${video.id}`}>{content}</Link>
}
