import { readValue, STORAGE_KEYS, writeValue } from '../storage/localStorageClient'

// Usuarios, planes, videos, suscripciones y pagos ya viven todos en Firebase
// (Auth + Firestore + Storage — ver README y los repositorios *.firebase.ts
// de cada entidad). No queda ninguna colección simulada en localStorage; esta
// función se deja como no-op por si a futuro se necesita sembrar algo local.

/** Inicializa las colecciones simuladas en localStorage la primera vez (hoy no hay ninguna). */
export function ensureSeeded(): void {
  const alreadySeeded = readValue<boolean>(STORAGE_KEYS.seeded)
  if (alreadySeeded) return
  writeValue(STORAGE_KEYS.seeded, true)
}
