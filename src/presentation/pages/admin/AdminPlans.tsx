import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { Spinner } from '../../components/ui/Spinner'
import { planRepository } from '../../../infrastructure/repositories/PlanRepository.mock'
import type { Plan, PlanDurationType } from '../../../domain/entities/Plan'
import { formatPlanDuration } from '../../../domain/entities/Plan'
import type { PlanInput } from '../../../domain/repositories/IPlanRepository'
import { formatCurrency } from '../../../shared/utils/format'

const DURATION_TYPES: PlanDurationType[] = ['horas', 'dias', 'semanas']

const emptyForm: PlanInput = {
  name: '',
  description: '',
  price: 0,
  currency: 'PEN',
  durationType: 'dias',
  durationValue: 1,
  features: [],
  isActive: true,
}

export function AdminPlans() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PlanInput>(emptyForm)
  const [featuresText, setFeaturesText] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function loadPlans() {
    setIsLoading(true)
    setPlans(await planRepository.list())
    setIsLoading(false)
  }

  useEffect(() => {
    loadPlans()
  }, [])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setFeaturesText('')
    setIsModalOpen(true)
  }

  function openEditModal(plan: Plan) {
    setEditingId(plan.id)
    const { id: _id, createdAt: _createdAt, ...rest } = plan
    setForm(rest)
    setFeaturesText(plan.features.join('\n'))
    setIsModalOpen(true)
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
      await loadPlans()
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
    await loadPlans()
  }

  async function toggleActive(plan: Plan) {
    await planRepository.update(plan.id, { isActive: !plan.isActive })
    await loadPlans()
  }

  return (
    <div>
      <Topbar title="Planes" subtitle="Define paquetes por horas, días o semanas" />
      <div className="p-6">
        <div className="mb-4 flex justify-end">
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> Nuevo plan
          </Button>
        </div>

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
              </div>
            ))}
          </div>
        )}
      </div>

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
          <div className="grid grid-cols-3 gap-4">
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
    </div>
  )
}
