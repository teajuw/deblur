'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import { useCalendarStore } from '@/store/calendar'

export function Header() {
  const { data: session, status } = useSession()
  const { viewMode, setViewMode, goToToday } = useCalendarStore()

  return (
    <header className="flex items-center justify-between flex-shrink-0">
      {/* Logo + Nav */}
      <div className="flex items-center gap-8">
        <div className="text-xl font-medium">
          <span className="text-white/90">de</span>
          <span className="text-[var(--neon-amber)]">blur</span>
          <span className="text-[var(--neon-amber)]">.</span>
        </div>

        <nav className="flex gap-1">
          <button
            onClick={() => setViewMode('year')}
            className={`
              px-3.5 py-1.5 rounded-md text-sm transition-colors
              ${viewMode === 'year'
                ? 'text-white/90 bg-white/5'
                : 'text-white/30 hover:text-white/60'
              }
            `}
          >
            Year
          </button>
          <button
            onClick={goToToday}
            className={`
              px-3.5 py-1.5 rounded-md text-sm transition-colors
              ${viewMode === 'today'
                ? 'text-white/90 bg-white/5'
                : 'text-white/30 hover:text-white/60'
              }
            `}
          >
            Today
          </button>
        </nav>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Groq button */}
        <button
          className="
            flex items-center gap-2 px-3 py-1.5
            rounded-md text-xs text-white/30
            hover:text-white/60 hover:bg-white/5
            transition-colors
          "
          title="Groq API"
        >
          <span>⚡</span>
          <span>Groq</span>
        </button>

        {/* Settings */}
        <button
          className="
            w-8 h-8 rounded-md
            text-white/30 hover:text-white/60 hover:bg-white/5
            transition-colors flex items-center justify-center
          "
          title="Settings"
        >
          ⚙
        </button>

        {/* Auth */}
        {status === 'loading' ? (
          <div className="w-7 h-7 rounded-full bg-white/5 animate-pulse" />
        ) : session ? (
          <div
            onClick={() => signOut()}
            className="
              w-7 h-7 rounded-full cursor-pointer
              bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-purple)]
              flex items-center justify-center
              text-[10px] font-medium text-white
              hover:ring-2 hover:ring-white/20 transition-all
            "
            title={session.user?.email || 'Sign out'}
          >
            {session.user?.email?.charAt(0).toUpperCase() || '?'}
          </div>
        ) : (
          <button
            onClick={() => signIn('google')}
            className="
              px-3 py-1.5 rounded-md text-xs
              bg-white/5 text-white/70 hover:text-white hover:bg-white/10
              transition-colors
            "
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  )
}
