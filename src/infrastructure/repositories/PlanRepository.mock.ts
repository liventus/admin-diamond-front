import type { Plan } from '../../domain/entities/Plan'
import type { IPlanRepository, PlanInput } from '../../domain/repositories/IPlanRepository'
import { delay, generateId, readCollection, STORAGE_KEYS, writeCollection } from '../storage/localStorageClient'

export class PlanRepositoryMock implements IPlanRepository {
  async list(): Promise<Plan[]> {
    await delay()
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    return [...plans].sort((a, b) => a.price - b.price)
  }

  async getById(id: string): Promise<Plan | null> {
    await delay(200)
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    return plans.find((p) => p.id === id) ?? null
  }

  async create(input: PlanInput): Promise<Plan> {
    await delay()
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    const plan: Plan = { ...input, id: generateId('plan'), createdAt: new Date().toISOString() }
    writeCollection(STORAGE_KEYS.plans, [...plans, plan])
    return plan
  }

  async update(id: string, input: Partial<PlanInput>): Promise<Plan> {
    await delay()
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    let updated: Plan | null = null
    const next = plans.map((p) => {
      if (p.id !== id) return p
      updated = { ...p, ...input }
      return updated
    })
    if (!updated) throw new Error('Plan no encontrado.')
    writeCollection(STORAGE_KEYS.plans, next)
    return updated
  }

  async remove(id: string): Promise<void> {
    await delay()
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    writeCollection(STORAGE_KEYS.plans, plans.filter((p) => p.id !== id))
  }
}

export const planRepository = new PlanRepositoryMock()
