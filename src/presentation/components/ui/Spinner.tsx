import { Loader2 } from 'lucide-react'
import clsx from 'clsx'

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={clsx('animate-spin text-diamond-silver', className)} />
}

export function FullPageSpinner() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-diamond-bg">
      <Spinner className="h-8 w-8" />
    </div>
  )
}
