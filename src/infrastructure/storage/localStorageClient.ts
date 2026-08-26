/**
 * Thin wrapper around localStorage. Ya no queda ninguna colección de negocio
 * simulada acá (todo vive en Firebase — ver `infrastructure/repositories/*.firebase.ts`);
 * solo se usa para la bandera `seeded` que evita re-inicializar en cada carga.
 */
const NAMESPACE = 'diamond_fitness'

function key(name: string): string {
  return `${NAMESPACE}:${name}`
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

export const STORAGE_KEYS = {
  seeded: 'seeded_v1',
} as const
