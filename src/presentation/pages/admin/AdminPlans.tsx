import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { Spinner } from '../../components/ui/Spinner'
import { planRepository } from '../../../infrastructure/repositories/PlanRepository.firebase'
import { videoRepository } from '../../../infrastructure/repositories/VideoRepository.firebase'
import type { Plan, PlanDurationType } from '../../../domain/entities/Plan'
import { formatPlanDuration } from '../../../domain/entities/Plan'
import type { PlanInput } from '../../../domain/repositories/IPlanRepository'
import type { Video } from '../../../domain/entities/Video'
import { formatCurrency } from '../../../shared/utils/format'
import { useAuth } from '../../context/AuthContext'
import { canManagePlans } from '../../../domain/entities/User'

const DURATION_TYPES: PlanDurationType[] = ['horas', 'dias', 'semanas']

const emptyForm: PlanInput = {
  name: '',
  description: '',
  price: 0,
  currency: 'PEN',
  durationType: 'dias',
  durationValue: 1,
  features: [],
  videoIds: [],
  isActive: true,
}

function planVideosSummary(plan: Pick<Plan, 'videoIds'>, totalVideos: number): string {
  if (plan.videoIds.length === 0) return 'Todos los videos'
  return `${plan.videoIds.length} de ${totalVideos} video${totalVideos === 1 ? '' : 's'}`
}

export function AdminPlans() {
  const { user } = useAuth()
  const canEdit = !!user && canManagePlans(user.role)

  const [plans, setPlans] = useState<Plan[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PlanInput>(emptyForm)
  const [featuresText, setFeaturesText] = useState('')
  // true = el plan da acceso a todo el catálogo (videoIds vacío); false = solo a los marcados abajo.
  const [includeAllVideos, setIncludeAllVideos] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  async function loadData() {
    setIsLoading(true)
    const [allPlans, allVideos] = await Promise.all([planRepository.list(), videoRepository.list()])
    setPlans(allPlans)
    setVideos(allVideos)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setFeaturesText('')
    setIncludeAllVideos(true)
    setIsModalOpen(true)
  }

  function openEditModal(plan: Plan) {
    setEditingId(plan.id)
    setForm({
      name: plan.name,
      description: plan.description,
      price: plan.price,
      currency: plan.currency,
      durationType: plan.durationType,
      durationValue: plan.durationValue,
      features: plan.features,
      videoIds: plan.videoIds,
      isActive: plan.isActive,
    })
    setFeaturesText(plan.features.join('\n'))
    setIncludeAllVideos(plan.videoIds.length === 0)
    setIsModalOpen(true)
  }

  function toggleVideoInPlan(videoId: string) {
    setForm((prev) => ({
      ...prev,
      videoIds: prev.videoIds.includes(videoId)
        ? prev.videoIds.filter((id) => id !== videoId)
        : [...prev.videoIds, videoId],
    }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    const payload: PlanInput = {
      ...form,
      price: Number(form.price),
      durationValue: Number(form.durationValue),
      features: featuresText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      videoIds: includeAllVideos ? [] : form.videoIds,
    }
    try {
      if (editingId) {
        await planRepository.update(editingId, payload)
        toast.success('Plan actualizado')
      } else {
        await planRepository.create(payload)
        toast.success('Plan creado')
      }
      setIsModalOpen(false)
      await loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el plan')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este plan?')) return
    await planRepository.remove(id)
    toast.success('Plan eliminado')
    await loadData()
  }

  async function toggleActive(plan: Plan) {
    await planRepository.update(plan.id, { isActive: !plan.isActive })
    await loadData()
  }

  return (
    <div>
      <Topbar title="Planes" subtitle="Define paquetes por horas, días o semanas" />
      <div className="p-4 sm:p-6">
        {!canEdit && (
          <div className="diamond-card mb-4 flex items-center gap-2 border-amber-900/60 bg-amber-950/20 p-4 text-sm text-amber-300">
            <Eye className="h-4 w-4" /> Modo solo lectura: solo un administrador puede crear, editar o
            eliminar planes.
          </div>
        )}

        {canEdit && (
          <div className="mb-4 flex justify-end">
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" /> Nuevo plan
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.id} className="diamond-card flex flex-col p-5">
                <div className="mb-2 flex items-start justify-between">
                  <h3 className="font-semibold text-diamond-white">{plan.name}</h3>
                  <Badge tone={plan.isActive ? 'success' : 'neutral'}>
                    {plan.isActive ? 'Activo' : 'Oculto'}
                  </Badge>
                </div>
                <p className="text-sm text-diamond-silver/70">{plan.description}</p>
                <p className="mt-3 text-xl font-bold diamond-gradient-text">
                  {formatCurrency(plan.price)}{' '}
                  <span className="text-sm font-normal text-diamond-silver/60">
                    / {formatPlanDuration(plan)}
                  </span>
                </p>
                <p className="mt-2 text-xs text-diamond-silver/60">{planVideosSummary(plan, videos.length)}</p>
                {canEdit && (
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" className="flex-1" onClick={() => openEditModal(plan)}>
                      <Pencil className="h-4 w-4" /> Editar
                    </Button>
                    <Button variant="secondary" className="flex-1" onClick={() => toggleActive(plan)}>
                      {plan.isActive ? 'Ocultar' : 'Activar'}
                    </Button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="rounded-xl border border-red-900 px-3 text-red-400 hover:bg-red-950"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {canEdit && (
      <Modal
        title={editingId ? 'Editar plan' : 'Nuevo plan'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Nombre del plan"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Textarea
            label="Descripción"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Precio (PEN)"
              type="number"
              min={0}
              step="0.10"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              required
            />
            <Input
              label="Duración"
              type="number"
              min={1}
              value={form.durationValue}
              onChange={(e) => setForm({ ...form, durationValue: Number(e.target.value) })}
              required
            />
            <Select
              label="Unidad"
              value={form.durationType}
              onChange={(e) => setForm({ ...form, durationType: e.target.value as PlanDurationType })}
            >
              {DURATION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>
          <Textarea
            label="Beneficios (uno por línea)"
            rows={4}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder={'Acceso a todos los videos\nSoporte por WhatsApp'}
          />

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm text-diamond-silver/80">
              <input
                type="checkbox"
                checked={includeAllVideos}
                onChange={(e) => setIncludeAllVideos(e.target.checked)}
                className="h-4 w-4 rounded border-diamond-border bg-diamond-surface2"
              />
              Incluye todos los videos del catálogo
            </label>

            {!includeAllVideos && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-wide text-diamond-silver/80">
                  Videos incluidos en este plan
                </label>
                {videos.length === 0 ? (
                  <p className="text-xs text-diamond-silver/50">
                    Todavía no subiste videos — sube alguno primero en "Videos" para poder agruparlos aquí.
                  </p>
                ) : (
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-xl border border-diamond-border bg-diamond-surface2 p-2">
                    {videos.map((video) => (
                      <label
                        key={video.id}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-diamond-silver hover:bg-diamond-surface"
                      >
                        <input
                          type="checkbox"
                          checked={form.videoIds.includes(video.id)}
                          onChange={() => toggleVideoInPlan(video.id)}
                          className="h-4 w-4 shrink-0 rounded border-diamond-border bg-diamond-surface2"
                        />
                        <span className="truncate">{video.title}</span>
                      </label>
                    ))}
                  </div>
                )}
                <p className="text-xs text-diamond-silver/50">
                  Un mismo video puede estar en varios planes a la vez (ej. un plan corto y uno largo que
                  ambos incluyan "Full Body").
                </p>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-diamond-silver/80">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-diamond-border bg-diamond-surface2"
            />
            Visible para los clientes
          </label>
          <Button type="submit" isLoading={isSaving} className="mt-2">
            {editingId ? 'Guardar cambios' : 'Crear plan'}
          </Button>
        </form>
      </Modal>
      )}
    </div>
  )
}
