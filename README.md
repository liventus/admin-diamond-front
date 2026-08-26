# Diamond Fitness — Admin (panel interno)

Panel de administración de **Diamond Fitness**. Es una app **separada** del
sitio público ([`../diamond-front`](../diamond-front)) — mismo proyecto de
Firebase, dominio y despliegue distintos. Ver el
[README raíz del monorepo](../README.md) para el porqué de la separación.

**Login, roles, planes y videos son reales**: usan **Firebase Authentication**,
**Firestore** (planes/videos) y **Firebase Storage** (el archivo de cada
video que subes acá). Solo **suscripciones y pagos** siguen simulados en el
`localStorage` del navegador (sin backend real).

## 🔒 Solo para staff

Esta app **rechaza a cualquier cuenta que no sea `admin` o `editor`**: si
alguien inicia sesión aquí con una cuenta que no está en la lista blanca de
staff, `AuthRepository` la desloguea al toque y `ProtectedRoute` lo manda de
vuelta al sitio público (`VITE_CONSUMER_APP_URL`) — nunca llega a ver el
panel, ni de casualidad tocando la URL a mano.

## ✨ Funcionalidades

- **Login social**: Google y Facebook (Firebase Authentication). No hay contraseñas.
- **Dos roles de staff**, dados de alta a mano (máximo 3-4 personas):

| Acción                                   | `admin` | `editor` |
|-------------------------------------------|:-------:|:--------:|
| Entrar al panel                            | ✅      | ✅       |
| Ver dashboard / planes / clientes          | ✅      | ✅ (solo ver) |
| Crear/editar/eliminar **videos**           | ✅      | ✅       |
| Crear/editar/eliminar **planes**           | ✅      | 🚫       |
| Otorgar/revocar **acceso de un cliente**   | ✅      | 🚫       |

  `editor` es el "admin de contenido": entra al mismo panel, ve todo, pero
  las acciones de Planes y Clientes están ocultas/deshabilitadas — solo
  puede subir/editar/eliminar videos.
- **Dashboard**: métricas (videos, planes, clientes registrados, clientes con
  acceso vigente, ingresos simulados).
- **Videos**: sube el archivo de video real a Firebase Storage (con barra de
  progreso), junto con título, descripción, categoría, nivel, duración y
  miniatura. Reemplazar el archivo de un video existente borra el anterior.
- **Planes** (solo `admin`): crea y edita paquetes por horas, días o semanas,
  con precio y beneficios.
- **Clientes** (solo `admin` otorga/revoca; `editor` solo ve la lista): lista
  a los usuarios registrados (Firestore) y su acceso vigente; permite
  otorgar un plan o revocar el acceso sin pasar por Yape.

## 🔐 Cómo se asigna el rol (sin backend, sin Cloud Functions)

Ver el detalle completo en el
[README raíz](../README.md#roles-y-adminallowlist-sin-backend-sin-cloud-functions).
En resumen: el correo tiene que existir en la colección `adminAllowlist` de
Firestore (`adminAllowlist/{correo}` → `{ role: 'admin' | 'editor' }`), dada
de alta a mano desde la consola de Firebase. Se recalcula en cada login, así
que quitarle a alguien su entrada lo baja a `consumer` (y por lo tanto lo
saca de este panel) automáticamente la próxima vez que inicie sesión.

## 🧱 Arquitectura

```
src/
├── domain/                # Entidades + contratos de repositorio.
│   ├── entities/           # User (roles + permisos), Video, Plan, Subscription, Payment.
│   └── repositories/       # I*Repository.
│
├── infrastructure/
│   ├── firebase/             # firebaseClient.ts → app/auth/db/storage + providers Google/Facebook.
│   ├── storage/               # Wrapper sobre localStorage (simula suscripciones/pagos).
│   ├── mock/                  # Solo inicializa subscriptions/payments vacíos (usuarios, planes y
│   │                             videos ya NO se siembran acá: viven en Firebase).
│   └── repositories/          # AuthRepository.firebase.ts, UserDirectory.firebase.ts,
│                                 PlanRepository.firebase.ts y VideoRepository.firebase.ts (reales,
│                                 Firestore/Storage) + SubscriptionRepository.mock.ts (localStorage).
│
├── presentation/
│   ├── context/AuthContext.tsx # Se suscribe a Firebase Auth (onAuthStateChanged).
│   ├── routes/                 # AppRouter + ProtectedRoute (bloquea todo lo que no sea staff).
│   ├── layouts/AdminLayout.tsx
│   ├── pages/admin/              # Dashboard, Videos, Planes, Clientes.
│   └── components/                # UI compartida (Button, Input, Modal, Sidebar...).
│
└── shared/                  # Utilidades transversales.
```

## 🧪 Desarrollo local con Firebase

Igual que `diamond-front`: por defecto habla con los emuladores locales
(`VITE_USE_FIREBASE_EMULATORS=true`). Levántalos desde la raíz del monorepo:

```bash
docker compose up
```

La UI del emulador queda en `http://localhost:4000` — ahí puedes crear tu
propio documento en `adminAllowlist` (ID = tu correo, campo `role: "admin"`)
para poder entrar a este panel en desarrollo.

## 🎥 Videos en Firebase Storage

El formulario "Nuevo video" sube el archivo directo a Firebase Storage
(`videos/{id}/{nombre}`, ver `storage.rules`) con una barra de progreso, y
guarda `storagePath` + `videoUrl` (la URL de descarga) en el documento de
Firestore (colección `videos`). `diamond-front` reproduce esa URL en un
`<video>` nativo, sin servicio de streaming externo. Al reemplazar el
archivo de un video existente, se borra el anterior; al eliminar un video
completo, también se borra su archivo en Storage.

## 🚀 Cómo levantar el proyecto

```bash
npm install
docker compose up   # desde la raíz del monorepo, en otra terminal
npm run dev          # por defecto en http://localhost:5174 si diamond-front ya usa 5173
```

```bash
npm run build     # compila TypeScript y genera el build de producción en dist/
npm run preview   # sirve el build de producción localmente
npm run lint      # corre ESLint
```

### Reiniciar los datos de la demo

- **Suscripciones y pagos**: `localStorage`, prefijo `diamond_fitness:`
  (DevTools → Application → Local Storage, o `localStorage.clear()`).
- **Usuarios, roles, planes y videos**: Firestore/Storage. En dev, bórralos
  desde la UI del emulador; en producción, desde la consola de Firebase o
  este mismo panel.

## ⚠️ Limitación actual

Planes y videos ya viven en el mismo Firestore/Storage que usa
`diamond-front` — lo que subas/edites aquí aparece directo en el sitio
público. Lo único que sigue separado por app es la simulación de
**suscripciones y pagos**, que vive en el `localStorage` de cada origen (ver
[README raíz](../README.md)).

## 🔌 Conectar un backend real más adelante

Planes y videos ya hablan con un backend real (Firebase). Solo queda
**suscripciones y pagos** (`SubscriptionRepository.mock.ts`) en localStorage:

1. Crea la implementación real (por ejemplo `SubscriptionRepository.firebase.ts`
   o `.http.ts`) que implemente `ISubscriptionRepository` en `domain/repositories/`
   — la autenticación, el directorio de usuarios, los planes y los videos ya
   hablan con Firebase real.
2. Reemplaza la instancia exportada en
   `infrastructure/repositories/SubscriptionRepository.mock.ts` por la nueva clase.
3. El resto de la aplicación no necesita cambios porque solo conoce las
   interfaces del dominio.
