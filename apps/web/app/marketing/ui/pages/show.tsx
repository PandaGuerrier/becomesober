import { Link } from '@adonisjs/inertia/react'

import AppStoreButton from '#common/ui/components/app_store_button'
import Seo from '#common/ui/components/seo'
import { Wordmark } from '#common/ui/components/app_logo'
import LegalNotice from '#marketing/ui/components/legal_notice'

export default function Page() {
  return (
    <div className="dark relative flex min-h-svh flex-col overflow-hidden bg-[#07070B] text-[#F4F1FA]">
      <Seo
        title="BecomeSober"
        description="Arrêter la puff, la cigarette, la vape ou autre chose : ta décision, tes raisons, un jour après l’autre."
      />
      {/* The app's violet light, rising from the bottom edge. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-40%] bottom-0 h-3/4 bg-[radial-gradient(ellipse_at_50%_100%,rgba(167,139,250,1)_0%,rgba(139,92,246,0.85)_18%,rgba(109,40,217,0.4)_42%,rgba(109,40,217,0)_70%)]"
      />

      <header className="relative z-10 flex items-center justify-end px-4 py-4 sm:px-8">
        <Link
          route="auth.sign_in.show"
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium backdrop-blur transition-colors hover:bg-white/15"
        >
          Backoffice
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
        <h1>
          <Wordmark className="text-5xl sm:text-7xl" />
        </h1>
        <p className="max-w-md text-lg text-[#D9D4E8] sm:text-xl">
          Ta décision, tes raisons, un jour après l’autre. Pour arrêter la puff, la cigarette, la
          vape ou autre chose.
        </p>
        <AppStoreButton className="mt-2" />
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-3 px-4 py-6 text-sm text-white/85">
        <a
          href="/privacy"
          className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-extrabold tracking-[0.12em] uppercase transition-colors hover:border-white"
        >
          Confidentialité
        </a>
        <LegalNotice />
        <span>© {new Date().getFullYear()} BecomeSober</span>
      </footer>
    </div>
  )
}
