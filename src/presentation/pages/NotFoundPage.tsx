import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-diamond-bg text-center">
      <h1 className="text-5xl font-bold diamond-gradient-text">404</h1>
      <p className="text-diamond-silver/70">Esta página no existe.</p>
      <Link to="/">
        <Button variant="secondary">Volver al inicio</Button>
      </Link>
    </div>
  )
}
