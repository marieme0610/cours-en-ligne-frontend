import { Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/brand/ThemeToggle'
import { HeroBento } from '@/components/home/HeroBento'

export function AuthLayout() {
  return (
    <div className="grid min-h-screen gap-6 p-3 sm:p-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-2 py-4 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="glass rounded-[2rem] p-7 sm:p-9">
            <Outlet />
          </div>
        </div>
      </div>

      <aside className="hidden flex-col justify-center gap-8 lg:flex">
        <p className="max-w-lg font-display text-4xl leading-tight font-semibold">Une leçon à la fois. Ta progression t’attend là où tu l’as laissée.</p>
        <HeroBento />
      </aside>
    </div>
  )
}
