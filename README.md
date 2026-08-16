# Diamond Fitness — Front

Plataforma web para que **Diamond Fitness** venda acceso a rutinas de ejercicio en video.
Este repositorio contiene **solo el frontend**. No hay backend real: toda la
"base de datos" vive en el `localStorage` del navegador y se simula con un
retardo de red para que se sienta como una API real.

## ✨ Funcionalidades

- **Login con roles**: administrador y consumidor.
- **Admin**
  - Sube "videos" (en realidad registra los IDs de Bunny.net Stream) con
    título, descripción, categoría, nivel y miniatura.
  - Crea planes/paquetes por **horas, días o semanas**, con precio y beneficios.
  - Ve un panel con métricas (videos, planes, clientes con acceso vigente, ingresos).
  - Ve el estado de suscripción de cada cliente.
- **Consumidor**
  - Ve el catálogo de videos (bloqueado con candado si no tiene plan activo).
  - Compra un plan simulando un pago con **Yape** (formulario con número y
    código de operación; cualquier número que empiece en 9 con 9 dígitos y
    un código de 6 dígitos aprueba el pago).
  - Al pagar, se activa (o extiende) su suscripción y puede reproducir los
    videos mientras el plan esté vigente.
  - Ve cuánto tiempo le queda de plan.

## 🧱 Arquitectura

Arquitectura por capas (clean-ish), pensada para que conectar un backend real
más adelante solo implique reemplazar la carpeta `infrastructure/`:

```
src/
├── domain/                # Entidades + contratos (interfaces) de repositorio.
│   ├── entities/           # User, Video, Plan, Subscription, Payment.
│   └── repositories/       # I*Repository (independientes de la implementación).
│
├── infrastructure/         # Implementación concreta de los contratos del dominio.
│   ├── storage/             # Wrapper sobre localStorage (simula una base de datos).
│   ├── mock/                # Datos semilla (usuarios, planes y videos demo).
│   └── repositories/        # *.mock.ts → implementan las interfaces de domain/
│                             usando localStorage + delay artificial.
│                             (Mañana: crear AuthRepository.http.ts, etc. e
│                             inyectarlo en su lugar sin tocar el resto del app).
│
├── presentation/            # Todo lo relacionado a UI/React.
│   ├── context/AuthContext.tsx
│   ├── routes/               # AppRouter + ProtectedRoute (guard por rol).
│   ├── layouts/               # AdminLayout / ConsumerLayout (sidebar + outlet).
│   ├── pages/admin/            # Dashboard, Videos, Planes, Clientes.
│   ├── pages/consumer/         # Dashboard, Planes, Checkout Yape, Videos, Player.
│   └── components/             # UI compartida (Button, Input, Modal, VideoCard...).
│
└── shared/                  # Utilidades y hooks transversales (formato de fecha/moneda,
                              hook useActiveSubscription, etc.)
```

## 🎥 Integración con Bunny.net

Cada video guarda `bunnyLibraryId` y `bunnyVideoId` (el GUID del video en
Bunny Stream). El reproductor construye la URL del iframe embebido así
(`src/domain/entities/Video.ts`):

```
https://iframe.mediadelivery.net/embed/{bunnyLibraryId}/{bunnyVideoId}
```

Cuando tengas tu cuenta de Bunny.net Stream, solo necesitas pegar esos dos
IDs en el formulario "Nuevo video" del panel de administrador — no hace
falta tocar código.

## 💳 Pagos (simulados)

El flujo de pago vive en `CheckoutYapePage` +
`SubscriptionRepository.mock.ts::payWithYape`. Es una simulación pensada
para que sea fácil de reemplazar por una pasarela real (Yape/Plin/Culqi/etc.)
más adelante: valida el formato del número y del código de operación,
"aprueba" el pago, crea el `Payment` y activa/extiende la `Subscription`
del usuario calculando la fecha de expiración según la duración del plan.

## 🔑 Usuarios de prueba

| Rol         | Correo            | Contraseña |
|-------------|--------------------|-----------|
| Administrador | admin@mail.com   | 123       |
| Consumidor    | user@mail.com    | 123       |

> Todo es local y de demostración: las contraseñas no están hasheadas ni
> son seguras a propósito.

## 🚀 Cómo levantar el proyecto

Requisitos: Node.js 18+ y npm.

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar en modo desarrollo
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

Otros scripts disponibles:

```bash
npm run build     # compila TypeScript y genera el build de producción en dist/
npm run preview   # sirve el build de producción localmente
npm run lint      # corre ESLint
```

### Reiniciar los datos de la demo

Los datos (usuarios, planes, videos, suscripciones y pagos) se guardan en
`localStorage` bajo claves con el prefijo `diamond_fitness:`. Para reiniciar
todo a los valores semilla, abre las DevTools del navegador → Application →
Local Storage → elimina esas claves (o ejecuta
`localStorage.clear()` en la consola) y recarga la página.

## 🔌 Conectar un backend real más adelante

1. Crea la implementación real (por ejemplo `AuthRepository.http.ts`) que
   implemente la interfaz correspondiente en `domain/repositories/`.
2. Reemplaza la instancia exportada en `infrastructure/repositories/*.mock.ts`
   (o el import en los componentes/hooks que la usan) por la nueva clase.
3. El resto de la aplicación (páginas, componentes, contexto de auth) no
   necesita cambios porque solo conoce las interfaces del dominio.
