import type { Plan } from '../entities/Plan'

export type PlanInput = Omit<Plan, 'id' | 'createdAt'>

export interface IPlanRepository {
  list(): Promise<Plan[]>
  getById(id: string): Promise<Plan | null>
  create(input: PlanInput): Promise<Plan>
  update(id: string, input: Partial<PlanInput>): Promise<Plan>
  remove(id: string): Promise<void>
}
