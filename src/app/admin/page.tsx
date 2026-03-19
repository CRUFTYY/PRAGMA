import { getAdminMetrics } from './queries'
import { Card } from '@/components/ui/card'
import { Users, DollarSign, TrendingUp, Star, ArrowUpRight, Activity, Palette } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboardPage({
    searchParams
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const sp = await searchParams
    const metrics = await getAdminMetrics()

    interface MetricCard {
        name: string
        value: string | number
        icon: any
        color: string
        bg: string
        border: string
        subValue?: string
    }

    // Convert revenue map to card items
    const revenueCards: MetricCard[] = Object.entries(metrics.revenue).map(([currency, amount]) => ({
        name: `Ganancias (${currency})`,
        value: `${currency === 'ARS' ? '$' : currency + ' '}${amount.toLocaleString()}`,
        icon: TrendingUp,
        color: currency === 'ARS' ? 'text-indigo-400' : 'text-emerald-400',
        bg: currency === 'ARS' ? 'bg-indigo-500/10' : 'bg-emerald-500/10',
        border: currency === 'ARS' ? 'border-indigo-500/20' : 'border-emerald-500/20'
    }))

    const cards: MetricCard[] = [
        {
            name: 'Usuarios Activos (15m)',
            value: metrics.activeUsers,
            icon: Activity,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20'
        },
        ...revenueCards,
        {
            name: 'Ventas Totales',
            value: metrics.totalSales,
            icon: DollarSign,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/20'
        },
        {
            name: 'Premium / Total',
            value: `${metrics.proCount} / ${metrics.totalUsers}`,
            icon: Star,
            subValue: `${metrics.premiumRatio.toFixed(1)}% ratio`,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
            border: 'border-amber-500/20'
        },
    ]

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Panel Ejecutivo</h1>
                    <p className="text-zinc-500 text-sm">Resumen en tiempo real del estado de PRAGMA.investments.</p>
                </div>
                <Link
                    href="/admin/brand"
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#22c55e]/10 border border-[#22c55e]/20 text-[#22c55e] text-sm font-bold hover:bg-[#22c55e]/20 transition-all group"
                >
                    <Palette className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    Manual de Marca
                </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div
                        key={card.name}
                        className={`p-6 rounded-2xl bg-zinc-900/40 backdrop-blur-md border ${card.border} hover:bg-zinc-900/60 transition-all group`}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2 rounded-xl ${card.bg}`}>
                                <card.icon className={`w-5 h-5 ${card.color}`} />
                            </div>
                            <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Live</span>
                        </div>
                        <h3 className="text-zinc-400 text-xs font-medium mb-1">{card.name}</h3>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl font-black text-white">{card.value}</p>
                            {card.subValue && <span className="text-[10px] text-zinc-500 font-bold">{card.subValue}</span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Growth Charts Section (Placeholder for now, can be populated with real historical data) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-8 rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm min-h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-lg font-bold text-white">Crecimiento de Registros</h3>
                            <p className="text-xs text-zinc-500 mt-1">Nuevos usuarios por semana</p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-bold tracking-widest uppercase flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +12%
                        </div>
                    </div>

                    <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                        <span className="text-zinc-600 font-medium text-sm italic">Gráfico de crecimiento de usuarios (Próximamente)</span>
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm min-h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-lg font-bold text-white">Ganancias Netas</h3>
                            <p className="text-xs text-zinc-500 mt-1">Evolución de ingresos recurrentes</p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-400 font-bold tracking-widest uppercase flex items-center gap-1">
                            <ArrowUpRight className="w-3 h-3" /> Máximo histórico
                        </div>
                    </div>

                    <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                        <span className="text-zinc-600 font-medium text-sm italic">Gráfico de ingresos históricos (Próximamente)</span>
                    </div>
                </div>
            </div>

            <AdminAnimations />
        </div>
    )
}

function AdminAnimations() {
    return (
        <script dangerouslySetInnerHTML={{
            __html: `
                if (typeof gsap !== 'undefined') {
                    // Animate metrics cards
                    gsap.from(".grid > div:first-child > div", {
                        y: 30,
                        opacity: 0,
                        duration: 0.8,
                        stagger: 0.1,
                        ease: "power3.out",
                        clearProps: "all"
                    });

                    // Animate charts containers
                    gsap.from(".grid-cols-1.lg\\\\:grid-cols-2 > div", {
                        scale: 0.95,
                        opacity: 0,
                        duration: 1,
                        stagger: 0.2,
                        delay: 0.4,
                        ease: "elastic.out(1, 0.8)",
                        clearProps: "all"
                    });
                }
            `
        }} />
    )
}
