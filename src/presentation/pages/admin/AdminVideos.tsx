import { useEffect, useRef, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { FileVideo, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import {
  deleteVideoFolder,
  uploadThumbnail,
  uploadVideoFile,
  videoRepository,
} from '../../../infrastructure/repositories/VideoRepository.firebase'
import { extractVideoMetadata } from '../../../shared/utils/videoMetadata'
import type { Video, VideoLevel } from '../../../domain/entities/Video'
import type { VideoInput } from '../../../domain/repositories/IVideoRepository'

const LEVELS: VideoLevel[] = ['principiante', 'intermedio', 'avanzado']

const emptyForm: VideoInput = {
  title: '',
  description: '',
  category: '',
  level: 'principiante',
  thumbnailUrl: '',
  storagePath: '',
  videoUrl: '',
  durationLabel: '',
}

function fileNameOf(storagePath: string): string {
  return storagePath.split('/').pop() ?? storagePath
}

export function AdminVideos() {
  const [videos, setVideos] = useState<Video[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<VideoInput>(emptyForm)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isReadingFile, setIsReadingFile] = useState(false)
  const [derivedDuration, setDerivedDuration] = useState<string | null>(null)
  const [thumbnailBlob, setThumbnailBlob] = useState<Blob | null>(null)
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function loadVideos() {
    setIsLoading(true)
    setVideos(await videoRepository.list())
    setIsLoading(false)
  }

  useEffect(() => {
    loadVideos()
  }, [])

  function resetFileState() {
    setSelectedFile(null)
    setDerivedDuration(null)
    setThumbnailBlob(null)
    setThumbnailPreviewUrl(null)
    setUploadProgress(null)
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    resetFileState()
    setIsModalOpen(true)
  }

  function openEditModal(video: Video) {
    setEditingId(video.id)
    setForm({
      title: video.title,
      description: video.description,
      category: video.category,
      level: video.level,
      thumbnailUrl: video.thumbnailUrl,
      storagePath: video.storagePath,
      videoUrl: video.videoUrl,
      durationLabel: video.durationLabel,
    })
    resetFileState()
    setIsModalOpen(true)
  }

  async function handleFileSelected(file: File | null) {
    setSelectedFile(file)
    setDerivedDuration(null)
    setThumbnailBlob(null)
    setThumbnailPreviewUrl(null)
    if (!file) return

    setIsReadingFile(true)
    try {
      const meta = await extractVideoMetadata(file)
      setDerivedDuration(meta.durationLabel)
      setThumbnailBlob(meta.thumbnailBlob)
      setThumbnailPreviewUrl(meta.thumbnailPreviewUrl)
    } catch {
      // Formato que el navegador no puede decodificar (ej. .wmv/.avi viejos):
      // se sube igual, pero sin miniatura/duración automáticas.
      toast.error('No se pudo leer la duración/miniatura de este video (formato no compatible). Se publicará sin ellas.')
    } finally {
      setIsReadingFile(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!editingId && !selectedFile) {
      toast.error('Selecciona el archivo de video a subir.')
      return
    }

    setIsSaving(true)
    try {
      let payload: VideoInput = form
      const previousStoragePath = editingId ? form.storagePath : null

      if (selectedFile) {
        setUploadProgress(0)
        const { id, storagePath, videoUrl } = await uploadVideoFile(selectedFile, setUploadProgress)
        const thumbnailUrl = thumbnailBlob ? await uploadThumbnail(thumbnailBlob, id) : form.thumbnailUrl
        payload = {
          ...form,
          storagePath,
          videoUrl,
          thumbnailUrl,
          durationLabel: derivedDuration ?? form.durationLabel,
        }
      }

      if (editingId) {
        await videoRepository.update(editingId, payload)
        toast.success('Video actualizado')
        // Si se reemplazó el archivo, borra el anterior (video + miniatura) para no dejar basura en Storage.
        if (selectedFile && previousStoragePath) {
          await deleteVideoFolder(previousStoragePath)
        }
      } else {
        await videoRepository.create(payload)
        toast.success('Video publicado')
      }
      setIsModalOpen(false)
      await loadVideos()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el video')
    } finally {
      setIsSaving(false)
      setUploadProgress(null)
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
      <Topbar title="Videos" subtitle="Sube y administra el catálogo en Firebase Storage" />
      <div className="p-4 sm:p-6">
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
                  <th className="p-4">Duración</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => (
                  <tr key={video.id} className="border-b border-diamond-border/60 last:border-0">
                    <td className="flex items-center gap-3 p-4">
                      {video.thumbnailUrl ? (
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="h-12 w-20 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded-lg bg-diamond-surface2 text-diamond-silver/40">
                          <FileVideo className="h-5 w-5" />
                        </div>
                      )}
                      <span className="font-medium text-diamond-white">{video.title}</span>
                    </td>
                    <td className="p-4 text-diamond-silver/80">{video.category}</td>
                    <td className="p-4 text-diamond-silver/80">{video.level}</td>
                    <td className="p-4 text-diamond-silver/60">{video.durationLabel || '—'}</td>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-wide text-diamond-silver/80">
              Archivo de video
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-xl border border-dashed border-diamond-border bg-diamond-surface2 px-4 py-3 text-left text-sm text-diamond-silver transition-colors hover:border-diamond-silver/50 hover:text-diamond-white"
            >
              {selectedFile ? <FileVideo className="h-4 w-4 shrink-0" /> : <Upload className="h-4 w-4 shrink-0" />}
              <span className="truncate">
                {selectedFile
                  ? selectedFile.name
                  : editingId && form.storagePath
                    ? `Video actual: ${fileNameOf(form.storagePath)} — toca para reemplazarlo`
                    : 'Toca para elegir el archivo de video'}
              </span>
            </button>
            {uploadProgress !== null && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-diamond-surface2">
                <div
                  className="h-full bg-diamond-white transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
            <p className="text-xs text-diamond-silver/50">
              La duración y la miniatura se sacan automáticamente del video (no hace falta cargarlas a
              mano). Sube de preferencia .mp4 — formatos viejos como .wmv/.avi no los reproducen los
              navegadores.
            </p>
          </div>

          {(isReadingFile || thumbnailPreviewUrl || (!selectedFile && editingId && form.thumbnailUrl)) && (
            <div className="flex items-center gap-3 rounded-xl border border-diamond-border bg-diamond-surface2 p-3">
              {isReadingFile ? (
                <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-lg bg-diamond-surface2">
                  <Spinner className="h-5 w-5" />
                </div>
              ) : thumbnailPreviewUrl ? (
                <img src={thumbnailPreviewUrl} alt="Miniatura detectada" className="h-16 w-28 shrink-0 rounded-lg object-cover" />
              ) : form.thumbnailUrl ? (
                <img src={form.thumbnailUrl} alt="Miniatura actual" className="h-16 w-28 shrink-0 rounded-lg object-cover" />
              ) : null}
              <div className="text-sm text-diamond-silver">
                {isReadingFile ? (
                  'Leyendo video…'
                ) : thumbnailPreviewUrl ? (
                  <>
                    Duración detectada: <strong className="text-diamond-white">{derivedDuration}</strong>
                  </>
                ) : (
                  <>
                    Duración actual: <strong className="text-diamond-white">{form.durationLabel || '—'}</strong>
                  </>
                )}
              </div>
            </div>
          )}

          <Button type="submit" isLoading={isSaving} className="mt-2">
            {editingId ? 'Guardar cambios' : 'Publicar video'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
