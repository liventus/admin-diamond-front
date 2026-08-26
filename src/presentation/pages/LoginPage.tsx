import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'
import { Button } from '../components/ui/Button'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.31A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.31v-3.1H1.3A12 12 0 0 0 0 12c0 1.94.47 3.77 1.3 5.41l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.59l4 3.1c.94-2.83 3.58-4.94 6.7-4.94Z"
      />
    </svg>
  )
}

// Facebook todavía no está habilitado en Firebase Console (falta crear la
// app en developers.facebook.com y pegar el App ID/Secret) — cuando esté
// listo, cambia esto a `true` para volver a mostrar el botón.
const FACEBOOK_ENABLED = false

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07Z" />
    </svg>
  )
}

export function LoginPage() {
  const { loginWithGoogle, loginWithFacebook, user, isLoading: isSessionLoading } = useAuth()
  const location = useLocation()

  const [error, setError] = useState<string | null>(null)
  const [pendingProvider, setPendingProvider] = useState<'google' | 'facebook' | null>(null)

  if (!isSessionLoading && user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/admin'} replace />
  }

  async function handleLogin(provider: 'google' | 'facebook') {
    setError(null)
    setPendingProvider(provider)
    try {
      const loggedUser = provider === 'google' ? await loginWithGoogle() : await loginWithFacebook()
      toast.success(`¡Bienvenido, ${loggedUser.name}!`)
      // Nada de navigate() aquí: el AuthContext se entera del login por su
      // propia suscripción a Firebase (que además hace una lectura a
      // Firestore) y puede tardar un poco más que este await. Si
      // navegáramos de una, ProtectedRoute podría alcanzar a evaluar el
      // `user` viejo (null) y rebotarnos de vuelta a /login. En cuanto el
      // contexto se actualice, el <Navigate> de arriba dispara solo.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')
      setPendingProvider(null)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-diamond-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Logo className="h-20 w-20" />
          <h1 className="text-xl font-bold tracking-wide">
            DIAMOND <span className="italic font-light text-diamond-silver">FITNESS</span>{' '}
            <span className="font-semibold text-diamond-sky">Admin</span>
          </h1>
        </div>

        <div className="diamond-card flex flex-col gap-4 border-diamond-sky/50 p-6">
          <div className="mx-auto flex items-center gap-1.5 rounded-full bg-diamond-sky px-3 py-1 text-xs font-bold tracking-wide text-diamond-bg">
            <ShieldAlert className="h-3.5 w-3.5" />
            ACCESO STAFF
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-diamond-white">Iniciar sesión</h2>
            <p className="mt-1 text-sm text-diamond-silver/70">
              Solo cuentas de staff (dadas de alta a mano) pueden entrar aquí.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            isLoading={pendingProvider === 'google'}
            disabled={pendingProvider !== null}
            onClick={() => handleLogin('google')}
          >
            <GoogleIcon />
            Continuar con Google
          </Button>

          {FACEBOOK_ENABLED && (
            <Button
              type="button"
              variant="secondary"
              isLoading={pendingProvider === 'facebook'}
              disabled={pendingProvider !== null}
              onClick={() => handleLogin('facebook')}
            >
              <FacebookIcon />
              Continuar con Facebook
            </Button>
          )}

          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          <p className="mt-2 text-center text-xs text-diamond-silver/50">
            ¿Eres cliente? Entra desde el sitio público de Diamond Fitness, no desde aquí.
          </p>
        </div>
      </div>
    </div>
  )
}
