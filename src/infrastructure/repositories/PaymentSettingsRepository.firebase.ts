import { doc, getDoc, setDoc } from 'firebase/firestore'
import type { PaymentSettings } from '../../domain/entities/PaymentSettings'
import { db } from '../firebase/firebaseClient'

const SETTINGS_DOC = 'paymentConfig'

/**
 * Configuración de pagos (`settings/paymentConfig`) — ver firestore.rules:
 * lectura pública, escritura solo admin.
 */
export class PaymentSettingsRepositoryFirebase {
  async get(): Promise<PaymentSettings | null> {
    const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC))
    if (!snap.exists()) return null
    const data = snap.data()
    return {
      yapeNumber: typeof data.yapeNumber === 'string' ? data.yapeNumber : '',
      yapeName: typeof data.yapeName === 'string' ? data.yapeName : '',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
    }
  }

  async update(input: { yapeNumber: string; yapeName: string }): Promise<PaymentSettings> {
    const settings: PaymentSettings = {
      yapeNumber: input.yapeNumber.trim(),
      yapeName: input.yapeName.trim(),
      updatedAt: new Date().toISOString(),
    }
    await setDoc(doc(db, 'settings', SETTINGS_DOC), settings)
    return settings
  }
}

export const paymentSettingsRepository = new PaymentSettingsRepositoryFirebase()
