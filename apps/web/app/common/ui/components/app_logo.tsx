import { Link } from '@adonisjs/inertia/react'

import { cn } from '@workspace/ui/lib/utils'

/** The « becomesober » wordmark: lower case, « sober » lit by the violet glow, as in the app. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-extrabold tracking-[-0.03em]', className)}>
      become
      <span className="text-[#7C3AED] dark:text-[#C4B5FD] dark:[text-shadow:0_0_0.4em_#8B5CF6]">
        sober
      </span>
    </span>
  )
}

export function AppLogo() {
  return (
    <Link route="marketing.show" prefetch className="flex items-center text-xl">
      <Wordmark />
    </Link>
  )
}
