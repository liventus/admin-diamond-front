import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, updateDoc } from 'firebase/firestore'
import type { Plan, PlanDurationType } from '../../domain/entities/Plan'
import type { IPlanRepository, PlanInput } from '../../domain/repositories/IPlanRepository'
import { db } from '../firebase/firebaseClient'

const DURATION_TYPES: PlanDurationType[] = ['horas', 'dias', 'semanas']

function isPlanDurationType(value: unknown): value is PlanDurationType {
  return typeof value === 'string' && (DURATION_TYPES as string[]).includes(value)
}

function toPlan(id: string, data: Record<string, unknown>): Plan {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    description: typeof data.description === 'string' ? data.description : '',
    price: typeof data.price === 'number' ? data.price : 0,
    currency: 'PEN',
    durationType: isPlanDurationType(data.durationType) ? data.durationType : 'dias',
    durationValue: typeof data.durationValue === 'number' ? data.durationValue : 1,
    features: Array.isArray(data.features) ? data.features.filter((f): f is string => typeof f === 'string') : [],
    videoIds: Array.isArray(data.videoIds) ? data.videoIds.filter((v): v is string => typeof v === 'string') : [],
    isActive: typeof data.isActive === 'boolean' ? data.isActive : true,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

/**
 * Planes reales en Firestore (colección `plans`, ver firestore.rules en la
 * raíz del monorepo: lectura pública, escritura solo para admin). Se
 * administran desde admin-diamond-front.
 */
export class PlanRepositoryFirebase implements IPlanRepository {
  private col = collection(db, 'plans')

  async list(): Promise<Plan[]> {
    const snap = await getDocs(this.col)
    return snap.docs.map((d) => toPlan(d.id, d.data())).sort((a, b) => a.price - b.price)
  }

  async getById(id: string): Promise<Plan | null> {
    const snap = await getDoc(doc(db, 'plans', id))
    return snap.exists() ? toPlan(snap.id, snap.data()) : null
  }

  async create(input: PlanInput): Promise<Plan> {
    const createdAt = new Date().toISOString()
    const ref = await addDoc(this.col, { ...input, createdAt })
    return { ...input, id: ref.id, createdAt }
  }

  async update(id: string, input: Partial<PlanInput>): Promise<Plan> {
    const ref = doc(db, 'plans', id)
    await updateDoc(ref, input)
    const snap = await getDoc(ref)
    if (!snap.exists()) throw new Error('Plan no encontrado.')
    return toPlan(snap.id, snap.data())
  }

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, 'plans', id))
  }
}

export const planRepository = new PlanRepositoryFirebase()
