/**
 * Configuración general de pagos, documento único en Firestore
 * (`settings/paymentConfig`). Guarda el número de Yape y el nombre a mostrar
 * en el checkout de diamond-front, editables desde este panel.
 */
export interface PaymentSettings {
  yapeNumber: string
  yapeName: string
  updatedAt: string
}
