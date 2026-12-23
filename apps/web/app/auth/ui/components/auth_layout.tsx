import React from 'react'

import { Toaster } from '@workspace/ui/components/sonner'

import { Wordmark } from '#common/ui/components/app_logo'

export interface AuthLayoutProps extends React.PropsWithChildren {}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <>
      <Toaster />

      <div className="dark relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#07070B] px-4 py-10 text-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[-40%] bottom-0 h-3/4 bg-[radial-gradient(ellipse_at_50%_100%,rgba(167,139,250,1)_0%,rgba(139,92,246,0.85)_18%,rgba(109,40,217,0.4)_42%,rgba(109,40,217,0)_70%)]"
        />

        <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6">
          <Wordmark className="text-4xl" />
          <div className="w-full rounded-3xl border border-white/10 bg-black/60 p-8 shadow-2xl backdrop-blur-xl [&_[data-slot=button]]:rounded-full [&_[data-slot=input]]:rounded-full">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
