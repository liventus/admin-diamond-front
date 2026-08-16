import type { User } from '../../domain/entities/User'
import type { Video } from '../../domain/entities/Video'
import type { Plan } from '../../domain/entities/Plan'
import {
  generateId,
  readValue,
  STORAGE_KEYS,
  writeCollection,
  writeValue,
} from '../storage/localStorageClient'

const SEED_USERS: User[] = [
  {
    id: 'user_admin',
    name: 'Administrador Diamond',
    email: 'admin@mail.com',
    password: '123',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_consumer',
    name: 'Cliente Diamond',
    email: 'user@mail.com',
    password: '123',
    role: 'consumer',
    createdAt: new Date().toISOString(),
  },
]

const SEED_PLANS: Plan[] = [
  {
    id: generateId('plan'),
    name: 'Pase Día',
    description: 'Acceso completo por 24 horas. Ideal para probar la plataforma.',
    price: 9.9,
    currency: 'PEN',
    durationType: 'dias',
    durationValue: 1,
    features: ['Acceso a todos los videos', 'Sin permanencia', 'Soporte por WhatsApp'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('plan'),
    name: 'Plan Semanal',
    description: 'Entrena toda la semana con acceso ilimitado a las rutinas.',
    price: 29.9,
    currency: 'PEN',
    durationType: 'semanas',
    durationValue: 1,
    features: ['Acceso a todos los videos', 'Nuevas rutinas cada semana', 'Soporte por WhatsApp'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('plan'),
    name: 'Plan Mensual',
    description: 'El plan más popular. Un mes completo de entrenamiento Diamond.',
    price: 79.9,
    currency: 'PEN',
    durationType: 'semanas',
    durationValue: 4,
    features: [
      'Acceso a todos los videos',
      'Rutinas nuevas cada semana',
      'Soporte prioritario',
      'Seguimiento de progreso',
    ],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('plan'),
    name: 'Pase 3 Horas',
    description: 'Acceso exprés para una sesión de entrenamiento puntual.',
    price: 4.9,
    currency: 'PEN',
    durationType: 'horas',
    durationValue: 3,
    features: ['Acceso a todos los videos', 'Ideal para una sesión'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

const SEED_VIDEOS: Video[] = [
  {
    id: generateId('video'),
    title: 'Full Body para principiantes',
    description: 'Rutina completa de cuerpo entero pensada para quienes recién empiezan.',
    category: 'Full Body',
    level: 'principiante',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=800&auto=format&fit=crop',
    bunnyLibraryId: '123456',
    bunnyVideoId: 'aaaaaaaa-1111-2222-3333-444444444444',
    durationLabel: '22:10',
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('video'),
    title: 'Piernas y glúteos intenso',
    description: 'Quema calorías y tonifica el tren inferior con esta rutina de alta intensidad.',
    category: 'Piernas',
    level: 'intermedio',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop',
    bunnyLibraryId: '123456',
    bunnyVideoId: 'bbbbbbbb-1111-2222-3333-444444444444',
    durationLabel: '18:45',
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('video'),
    title: 'HIIT quema grasa 20 minutos',
    description: 'Entrenamiento por intervalos de alta intensidad para maximizar la quema calórica.',
    category: 'HIIT',
    level: 'avanzado',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=800&auto=format&fit=crop',
    bunnyLibraryId: '123456',
    bunnyVideoId: 'cccccccc-1111-2222-3333-444444444444',
    durationLabel: '20:00',
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('video'),
    title: 'Espalda y brazos con mancuernas',
    description: 'Fortalece espalda y brazos usando solo un par de mancuernas.',
    category: 'Tren superior',
    level: 'intermedio',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1571731956672-f2b94d7dd0cb?q=80&w=800&auto=format&fit=crop',
    bunnyLibraryId: '123456',
    bunnyVideoId: 'dddddddd-1111-2222-3333-444444444444',
    durationLabel: '25:30',
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId('video'),
    title: 'Movilidad y estiramiento',
    description: 'Rutina de cierre para mejorar movilidad articular y reducir dolores musculares.',
    category: 'Movilidad',
    level: 'principiante',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop',
    bunnyLibraryId: '123456',
    bunnyVideoId: 'eeeeeeee-1111-2222-3333-444444444444',
    durationLabel: '15:20',
    createdAt: new Date().toISOString(),
  },
]

/** Seeds localStorage on first load so the demo works out of the box. */
export function ensureSeeded(): void {
  const alreadySeeded = readValue<boolean>(STORAGE_KEYS.seeded)
  if (alreadySeeded) return

  writeCollection(STORAGE_KEYS.users, SEED_USERS)
  writeCollection(STORAGE_KEYS.plans, SEED_PLANS)
  writeCollection(STORAGE_KEYS.videos, SEED_VIDEOS)
  writeCollection(STORAGE_KEYS.subscriptions, [])
  writeCollection(STORAGE_KEYS.payments, [])
  writeValue(STORAGE_KEYS.seeded, true)
}
