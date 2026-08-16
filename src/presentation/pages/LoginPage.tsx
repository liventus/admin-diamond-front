import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export function LoginPage() {
  const { login, user, isLoading: isSessionLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isSessionLoading && user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/admin'} replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const loggedUser = await login(email, password)
      toast.success(`¡Bienvenido, ${loggedUser.name}!`)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function fillDemo() {
    setEmail('admin@mail.com')
    setPassword('123')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-diamond-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Logo className="h-20 w-20" />
          <h1 className="text-xl font-bold tracking-wide">
            DIAMOND <span className="italic font-light text-diamond-silver">FITNESS</span>{' '}
            <span className="text-diamond-silver/60">Admin</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="diamond-card flex flex-col gap-4 p-6">
          <h2 className="text-center text-lg font-semibold text-diamond-white">Iniciar sesión</h2>

          <Input
            id="email"
            label="Correo"
            type="email"
            placeholder="tucorreo@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
          <Input
            id="password"
            label="Contraseña"
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <Button type="submit" isLoading={isSubmitting} className="mt-1">
            <Lock className="h-4 w-4" />
            Ingresar
          </Button>

          <div className="mt-2 rounded-xl border border-dashed border-diamond-border p-3">
            <p className="mb-2 flex items-center gap-1.5 text-xs text-diamond-silver/70">
              <Mail className="h-3.5 w-3.5" /> Credencial de demo (proyecto sin backend real):
            </p>
            <button
              type="button"
              onClick={fillDemo}
              className="w-full rounded-lg bg-diamond-surface2 px-2 py-1.5 text-xs text-diamond-silver hover:text-diamond-white"
            >
              admin@mail.com
            </button>
            <p className="mt-2 text-center text-xs text-diamond-silver/50">Contraseña: 123</p>
          </div>
        </form>
      </div>
    </div>
  )
}
