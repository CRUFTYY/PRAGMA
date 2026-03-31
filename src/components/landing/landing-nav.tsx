'use client'

import React from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import AuthButton from '@/components/auth-button'
import { usePathname } from 'next/navigation'

const menuItems = [
    { name: 'Valuación', href: '/valuacion' },
    { name: 'Bitácora', href: '/bitacora' },
    { name: 'Simulador', href: '/simulador' },
    { name: 'Manifiesto', href: '/manifiesto' },
]

export function LandingNav() {
    const [menuState, setMenuState] = React.useState(false)
    const [isScrolled, setIsScrolled] = React.useState(false)
    const pathname = usePathname()

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        // Check initial scroll position
        handleScroll()
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <header className="fixed top-0 w-full z-50">
            <nav
                data-state={menuState ? 'active' : 'inactive'}
                className="w-full px-2 group">
                <div className={cn(
                    'mx-auto mt-2 transition-all duration-300',
                    isScrolled 
                        ? 'bg-[#050505]/80 max-w-4xl rounded-2xl border border-white/5 backdrop-blur-lg px-5 shadow-2xl shadow-black/50'
                        : 'max-w-7xl px-6 lg:px-12 bg-transparent border-transparent'
                )}>
                    <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
                        <div className="flex w-full justify-between items-center lg:w-auto">
                            {/* Logo PRAGMA */}
                            <Link
                                href="/"
                                aria-label="PRAGMA.investments home"
                                className="flex items-center gap-2 transition-opacity hover:opacity-80">
                                <img src="/logo.svg" alt="PRAGMA.investments Logo" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" suppressHydrationWarning draggable={false} onContextMenu={(e) => e.preventDefault()} />
                                <span className={cn(
                                    "font-bold tracking-tight text-sm flex items-baseline gap-0.5 transition-colors",
                                    isScrolled ? "text-white" : "text-zinc-300"
                                )}>
                                    PRAGMA<span className="text-[17px] lowercase opacity-60 font-medium hidden sm:inline-block">.investments</span>
                                </span>
                            </Link>

                            <button
                                onClick={() => setMenuState(!menuState)}
                                aria-label={menuState ? 'Close Menu' : 'Open Menu'}
                                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden text-zinc-400 hover:text-white transition-colors">
                                <Menu className="in-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                                <X className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200 text-white" />
                            </button>
                        </div>

                        {/* Menú Desktop (Centro) */}
                        <div className={cn(
                            "absolute inset-0 m-auto hidden size-fit lg:block transition-all duration-300",
                            isScrolled ? "top-1/2 -translate-y-1/2" : "top-1/2 -translate-y-1/2"
                        )}>
                            <ul className="flex gap-8 text-sm">
                                {menuItems.map((item, index) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <li key={index}>
                                            <Link
                                                href={item.href}
                                                className={cn(
                                                    "block duration-150 transition-colors",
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
                            "bg-[#080808] border border-white/5 lg:bg-transparent lg:border-transparent",
                            "group-data-[state=active]:block lg:group-data-[state=active]:flex",
                            "mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl p-6 shadow-2xl shadow-black",
                            "md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:p-0 lg:shadow-none"
                        )}>
                            {/* Menú Mobile solo visible cuando está abierto */}
                            <div className="lg:hidden w-full">
                                <ul className="space-y-6 text-base w-full">
                                    {menuItems.map((item, index) => {
                                        const isActive = pathname === item.href
                                        return (
                                            <li key={index}>
                                                <Link
                                                    href={item.href}
                                                    onClick={() => setMenuState(false)}
                                                    className={cn(
                                                        "block w-full duration-150 py-2 border-b border-white/5",
                                                        isActive 
                                                            ? "text-emerald-400 font-medium" 
                                                            : "text-zinc-400 hover:text-white hover:border-white/20"
                                                    )}>
                                                    <span>{item.name}</span>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                            
                            {/* CTA Botones */}
                            <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-4 sm:space-y-0 md:w-fit pt-4 lg:pt-0">
                                <div className={cn("hidden lg:block", isScrolled ? 'opacity-100' : 'opacity-100')}>
                                    <AuthButton className="text-sm text-zinc-400 hover:text-white transition-colors bg-transparent border-0 hover:bg-transparent shadow-none w-full sm:w-auto" text="Entrar" />
                                </div>
                                <div className={cn(isScrolled ? 'lg:inline-flex' : 'inline-flex', "w-full sm:w-auto")}>
                                     {/* Wrapping the primary call to action in AuthButton components which link to /login automatically via server logic */}
                                    <AuthButton className="w-full" text="Comenzar Gratis" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    )
}
