/**
 * Thin wrapper around localStorage that acts as our fake "database".
 * Swapping this project to a real backend later means only touching
 * the `infrastructure/repositories/*` files, not the rest of the app.
 */
const NAMESPACE = 'diamond_fitness'

function key(name: string): string {
  return `${NAMESPACE}:${name}`
}

export function readCollection<T>(name: string, fallback: T[]): T[] {
  const raw = localStorage.getItem(key(name))
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T[]
  } catch {
    return fallback
  }
}

export function writeCollection<T>(name: string, data: T[]): void {
  localStorage.setItem(key(name), JSON.stringify(data))
}

export function readValue<T>(name: string): T | null {
  const raw = localStorage.getItem(key(name))
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function writeValue<T>(name: string, value: T): void {
  localStorage.setItem(key(name), JSON.stringify(value))
}

export function removeValue(name: string): void {
  localStorage.removeItem(key(name))
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** Simulates network latency so loading states feel real against a future backend. */
export function delay(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const STORAGE_KEYS = {
  users: 'users',
  videos: 'videos',
  plans: 'plans',
  subscriptions: 'subscriptions',
  payments: 'payments',
  session: 'session',
  seeded: 'seeded_v1',
} as const
