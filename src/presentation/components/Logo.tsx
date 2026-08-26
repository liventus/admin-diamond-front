import clsx from 'clsx'
import logo from '../../assets/logo.jpeg'

export function Logo({ className, showText = false }: { className?: string; showText?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={logo} alt="Diamond Fitness" className={clsx('rounded-lg object-cover', className)} />
      {showText && (
        <span className="flex items-center gap-2 text-lg font-bold tracking-wide">
          DIAMOND <span className="italic font-light text-diamond-silver">FITNESS</span>
          <span className="rounded-full bg-diamond-sky px-2 py-0.5 text-[10px] font-bold tracking-wider text-diamond-bg">
            STAFF
          </span>
        </span>
      )}
    </div>
  )
}
