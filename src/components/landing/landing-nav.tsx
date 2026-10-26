'use client'

import React from 'react'
import Link from 'next/link'
import { Menu, X, LayoutDashboard } from 'lucide-react'
import { cn } from '@/lib/utils'
import AuthButton from '@/components/auth-button'
import { usePathname } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

const menuItems = [
    { name: 'Valuación', href: '/valuacion' },
    { name: 'Bitácora', href: '/bitacora' },
    { name: 'Simulador', href: '/simulador' },
    { name: 'Manifiesto', href: '/manifiesto' },
    { name: 'Precios', href: '/pricing' },
]

export function LandingNav() {
    const [menuState, setMenuState] = React.useState(false)
    const [isScrolled, setIsScrolled] = React.useState(false)
    const [user, setUser] = React.useState<User | null | undefined>(undefined) // undefined = cargando
    const pathname = usePathname()

    React.useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50)
        window.addEventListener('scroll', handleScroll, { passive: true })
        handleScroll()
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Escape closes the mobile menu
    React.useEffect(() => {
        if (!menuState) return
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuState(false) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [menuState])

    // Sesión: Supabase se importa diferido, cuando el hilo principal queda libre
    // tras la hidratación (fuera del JS inicial y de las tareas de carga).
    React.useEffect(() => {
        let cancelled = false
        const run = () => import('@/lib/supabase').then(({ createClient }) =>
            createClient().auth.getUser().then(({ data }) => { if (!cancelled) setUser(data.user ?? null) }))
        const idle = typeof requestIdleCallback === 'function'
        const id = idle ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 300)
        return () => {
            cancelled = true
            if (idle) cancelIdleCallback(id as number)
            else clearTimeout(id)
        }
    }, [])

    return (
        <header className="fixed top-0 w-full z-50 pt-safe">
            <nav
                data-state={menuState ? 'active' : 'inactive'}
                className="w-full px-2 group">
                <div data-sticky-glass={isScrolled ? '' : undefined} className={cn(
                    'mx-auto mt-2 transition duration-300',
                    isScrolled 
                        ? 'bg-app/80 max-w-4xl rounded-2xl border border-white/5 backdrop-blur-lg px-5 shadow-2xl shadow-black/50'
                        : 'max-w-7xl px-6 lg:px-12 bg-transparent border-transparent'
                )}>
                    <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
                        <div className="flex w-full justify-between items-center lg:w-auto">
                            {/* Logo PRAGMA */}
                            <Link
                                href="/"
                                aria-label="PRAGMA.investments — inicio"
                                className="flex items-center gap-2 transition-opacity hover:opacity-80">
                                <img src="/logo.svg" alt="" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" draggable={false} />
                                <span className={cn(
                                    "font-bold tracking-tight text-base flex items-baseline gap-0.5 transition-colors whitespace-nowrap",
                                    isScrolled ? "text-white" : "text-zinc-300"
                                )}>
                                    PRAGMA<span className="text-xs lowercase text-zinc-400 font-medium hidden sm:inline-block">.investments</span>
                                </span>
                            </Link>

                            <button
                                onClick={() => setMenuState(!menuState)}
                                aria-label={menuState ? 'Cerrar menú' : 'Abrir menú'}
                                aria-expanded={menuState}
                                aria-controls="landing-mobile-menu"
                                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden text-zinc-300 hover:text-white transition-colors">
                                <Menu className="in-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                                <X className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200 text-white" />
                            </button>
                        </div>

                        {/* Menú Desktop (Centro) */}
                        <div className={cn(
                            "absolute inset-0 m-auto hidden size-fit lg:block transition duration-300",
                            isScrolled ? "top-1/2 -translate-y-1/2" : "top-1/2 -translate-y-1/2"
                        )}>
                            <ul className="flex gap-8 text-sm">
                                {menuItems.map((item, index) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <li key={index}>
                                            <Link
                                                href={item.href}
                                                aria-current={isActive ? 'page' : undefined}
                                                className={cn(
                                                    "block py-2 duration-150 transition-colors",
                                                    isActive 
                                                        ? "text-emerald-400 font-medium" 
                                                        : "text-zinc-400 hover:text-white"
                                                )}>
                                                <span>{item.name}</span>
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>

                        {/* Contenedor Derecho (Botones Desktop + Menú Mobile expandido) */}
                        <div className={cn(
                            "bg-surface border border-white/5 lg:bg-transparent lg:border-transparent",
                            "group-data-[state=active]:block lg:group-data-[state=active]:flex",
                            "mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl p-6 shadow-2xl shadow-black",
                            "md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:p-0 lg:shadow-none"
                        )}>
                            {/* Menú Mobile solo visible cuando está abierto */}
                            <div id="landing-mobile-menu" className="lg:hidden w-full">
                                <ul className="space-y-2 text-base w-full">
                                    {menuItems.map((item, index) => {
                                        const isActive = pathname === item.href
                                        return (
                                            <li key={index}>
                                                <Link
                                                    href={item.href}
                                                    onClick={() => setMenuState(false)}
                                                    aria-current={isActive ? 'page' : undefined}
                                                    className={cn(
                                                        "flex items-center min-h-11 w-full duration-150 border-b border-white/[0.05] last:border-0",
                                                        isActive 
                                                            ? "text-emerald-400 font-medium" 
                                                            : "text-zinc-300 hover:text-white hover:border-white/20"
                                                    )}>
                                                    <span>{item.name}</span>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                            
                            {/* CTA Botones */}
                            <div className="flex w-full flex-col gap-3 sm:flex-row md:w-fit pt-4 lg:pt-0 items-center">
                                {user ? (
                                    /* Usuario logueado → botón al dashboard */
                                    <Link
                                        href="/dashboard"
                                        className="flex items-center gap-2 text-sm font-semibold px-5 min-h-11 lg:min-h-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition duration-200 w-full sm:w-auto justify-center"
                                    >
                                        <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                                        Ir al dashboard
                                    </Link>
                                ) : user === null ? (
                                    /* No logueado → botones de auth */
                                    <>
                                        {/* En el menú móvil va debajo de "Comenzar" como acción secundaria, para quien ya tiene cuenta */}
                                        <div className="order-2 lg:order-none w-full sm:w-auto">
                                            <AuthButton className="text-sm text-zinc-300 hover:text-white transition-colors bg-transparent border border-white/10 lg:border-0 hover:bg-white/5 lg:hover:bg-transparent shadow-none px-3 min-h-11 lg:min-h-9 rounded-lg w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400" text="Entrar" />
                                        </div>
                                        <div className={cn(isScrolled ? 'lg:inline-flex' : 'inline-flex', "w-full sm:w-auto")}>
                                            <AuthButton className="text-sm font-semibold px-5 min-h-11 lg:min-h-9 bg-white text-black rounded-lg hover:bg-zinc-200 transition duration-200 shadow-none w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black" text="Comenzar" />
                                        </div>
                                    </>
                                ) : (
                                    /* Cargando → placeholder invisible para evitar layout shift */
                                    <div className="w-28 h-9 rounded-lg bg-white/5 animate-pulse" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    )
}
