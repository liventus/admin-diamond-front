import clsx from 'clsx'
import logo from '../../assets/logo.jpeg'

export function Logo({ className, showText = false }: { className?: string; showText?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={logo} alt="Diamond Fitness" className={clsx('rounded-lg object-cover', className)} />
      {showText && (
        <span className="text-lg font-bold tracking-wide">
          DIAMOND <span className="italic font-light text-diamond-silver">FITNESS</span>
        </span>
      )}
    </div>
  )
}
