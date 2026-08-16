import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { videoRepository } from '../../../infrastructure/repositories/VideoRepository.mock'
import type { Video, VideoLevel } from '../../../domain/entities/Video'
import type { VideoInput } from '../../../domain/repositories/IVideoRepository'

const LEVELS: VideoLevel[] = ['principiante', 'intermedio', 'avanzado']

const emptyForm: VideoInput = {
  title: '',
  description: '',
  category: '',
  level: 'principiante',
  thumbnailUrl: '',
  bunnyLibraryId: '',
  bunnyVideoId: '',
  durationLabel: '',
}

export function AdminVideos() {
  const [videos, setVideos] = useState<Video[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<VideoInput>(emptyForm)
  const [isSaving, setIsSaving] = useState(false)

  async function loadVideos() {
    setIsLoading(true)
    setVideos(await videoRepository.list())
    setIsLoading(false)
  }

  useEffect(() => {
    loadVideos()
  }, [])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setIsModalOpen(true)
  }

  function openEditModal(video: Video) {
    setEditingId(video.id)
    const { id: _id, createdAt: _createdAt, ...rest } = video
    setForm(rest)
    setIsModalOpen(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    try {
      if (editingId) {
        await videoRepository.update(editingId, form)
        toast.success('Video actualizado')
      } else {
        await videoRepository.create(form)
        toast.success('Video publicado')
      }
      setIsModalOpen(false)
      await loadVideos()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el video')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este video? Esta acción no se puede deshacer.')) return
    await videoRepository.remove(id)
    toast.success('Video eliminado')
    await loadVideos()
  }

  return (
    <div>
      <Topbar title="Videos" subtitle="Administra el contenido servido desde Bunny.net" />
      <div className="p-6">
        <div className="mb-4 flex justify-end">
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> Nuevo video
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : videos.length === 0 ? (
          <p className="text-center text-diamond-silver/60">Aún no has subido videos.</p>
        ) : (
          <div className="diamond-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-diamond-border text-diamond-silver/60">
                <tr>
                  <th className="p-4">Video</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Nivel</th>
                  <th className="p-4">Bunny Library / Video ID</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => (
                  <tr key={video.id} className="border-b border-diamond-border/60 last:border-0">
                    <td className="flex items-center gap-3 p-4">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-12 w-20 rounded-lg object-cover"
                      />
                      <span className="font-medium text-diamond-white">{video.title}</span>
                    </td>
                    <td className="p-4 text-diamond-silver/80">{video.category}</td>
                    <td className="p-4 text-diamond-silver/80">{video.level}</td>
                    <td className="p-4 font-mono text-xs text-diamond-silver/60">
                      {video.bunnyLibraryId} / {video.bunnyVideoId}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(video)}
                          className="rounded-lg p-2 text-diamond-silver hover:bg-diamond-surface2 hover:text-diamond-white"
                          aria-label="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(video.id)}
                          className="rounded-lg p-2 text-red-400 hover:bg-red-950"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        title={editingId ? 'Editar video' : 'Nuevo video'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Título"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Textarea
            label="Descripción"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Categoría"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Piernas, HIIT..."
              required
            />
            <Select
              label="Nivel"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value as VideoLevel })}
            >
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Duración (mm:ss)"
            value={form.durationLabel}
            onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
            placeholder="20:00"
            required
          />
          <Input
            label="URL de miniatura"
            value={form.thumbnailUrl}
            onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
            placeholder="https://..."
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Bunny Library ID"
              value={form.bunnyLibraryId}
              onChange={(e) => setForm({ ...form, bunnyLibraryId: e.target.value })}
              placeholder="123456"
              required
            />
            <Input
              label="Bunny Video ID (GUID)"
              value={form.bunnyVideoId}
              onChange={(e) => setForm({ ...form, bunnyVideoId: e.target.value })}
              placeholder="xxxxxxxx-xxxx-..."
              required
            />
          </div>
          <p className="text-xs text-diamond-silver/50">
            Estos IDs se usan para construir el reproductor embebido de Bunny.net Stream cuando conectes
            el backend real.
          </p>
          <Button type="submit" isLoading={isSaving} className="mt-2">
            {editingId ? 'Guardar cambios' : 'Publicar video'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
