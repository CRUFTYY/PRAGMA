import { getAdminMetrics, getUserGrowthData, getRevenueHistoryData, getActivityAverageData, getUserActivityDetail } from './queries'
import { Card } from '@/components/ui/card'
import { Users, DollarSign, TrendingUp, Star, ArrowUpRight, Activity, Palette, Search, BarChart2 } from 'lucide-react'
import Link from 'next/link'
import { UserGrowthChart } from './user-growth-chart'
import { RevenueChart } from './revenue-chart'
import { ActivityAverageChart, UserActivityChart } from './activity-chart'
import { AdminAnimations } from './components/admin-animations'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default async function AdminDashboardPage({
    searchParams
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const sp = await searchParams
    const userQuery = typeof sp.uq === 'string' ? sp.uq : undefined

    const [metrics, userGrowth, revenueHistory, activityData, userActivity] = await Promise.all([
        getAdminMetrics(),
        getUserGrowthData(),
        getRevenueHistoryData(),
        getActivityAverageData(),
        userQuery ? getUserActivityDetail(userQuery) : Promise.resolve(null),
    ])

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
                    <p className="text-zinc-400 text-sm">Resumen en tiempo real del estado de PRAGMA.investments.</p>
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
                        className={`admin-metric-card p-6 rounded-2xl bg-zinc-900/40 backdrop-blur-md border ${card.border} hover:bg-zinc-900/60 transition-all group`}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2 rounded-xl ${card.bg}`}>
                                <card.icon className={`w-5 h-5 ${card.color}`} />
                            </div>
                            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Live</span>
                        </div>
                        <h3 className="text-zinc-400 text-xs font-medium mb-1">{card.name}</h3>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl font-black text-white">{card.value}</p>
                            {card.subValue && <span className="text-[10px] text-zinc-400 font-bold">{card.subValue}</span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Growth Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="admin-chart-card p-8 rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm min-h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-lg font-bold text-white">Crecimiento de Registros</h3>
                            <p className="text-xs text-zinc-400 mt-1">Nuevos usuarios por semana</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 ${
                            userGrowth.growthPct >= 0
                                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                : 'bg-red-500/10 border border-red-500/20 text-red-400'
                        }`}>
                            <TrendingUp className="w-3 h-3" />
                            {userGrowth.growthPct >= 0 ? '+' : ''}{userGrowth.growthPct}%
                        </div>
                    </div>
                    <UserGrowthChart data={userGrowth.data} />
                </div>

                <div className="admin-chart-card p-8 rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm min-h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-lg font-bold text-white">Ganancias Netas</h3>
                            <p className="text-xs text-zinc-400 mt-1">Evolución de ingresos recurrentes</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 ${
                            revenueHistory.isRecord
                                ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
                                : 'bg-zinc-800 border border-zinc-700 text-zinc-400'
                        }`}>
                            <ArrowUpRight className="w-3 h-3" />
                            {revenueHistory.isRecord ? 'Máximo histórico' : 'Últimas 12 sem.'}
                        </div>
                    </div>
                    <RevenueChart data={revenueHistory.data} />
                </div>
            </div>

            {/* Activity Section */}
            <div className="space-y-6 admin-activity-section">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">Actividad de Usuarios</h2>
                        <p className="text-zinc-400 text-xs mt-1">
                            {activityData.totalEntries.toLocaleString()} entradas registradas en las últimas 12 semanas
                        </p>
                    </div>
                    <form action="/admin" className="relative group w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-violet-400 transition-colors" />
                        <input
                            name="uq"
                            defaultValue={userQuery}
                            placeholder="Buscar actividad de un usuario..."
                            className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500/40 transition-all"
                        />
                    </form>
                </div>

                {/* User Activity Result */}
                {userQuery && (
                    <div className="admin-chart-card rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm overflow-hidden">
                        {userActivity ? (
                            <>
                                <div className="flex items-center gap-4 p-8 pb-0">
                                    <Avatar className="h-10 w-10 border border-white/10">
                                        <AvatarImage src={userActivity.user.avatar_url || ''} />
                                        <AvatarFallback className="bg-zinc-900 text-zinc-400 text-sm">
                                            {userActivity.user.name?.[0]?.toUpperCase() || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white font-bold truncate">{userActivity.user.name}</p>
                                        <p className="text-zinc-400 text-xs truncate">{userActivity.user.email}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-2xl font-black text-cyan-300 tabular-nums">{userActivity.user.totalEntries}</p>
                                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">entradas totales</p>
                                    </div>
                                    {userActivity.user.lastSeen && (
                                        <div className="text-right shrink-0 hidden md:block">
                                            <p className="text-sm font-bold text-white">
                                                {new Date(userActivity.user.lastSeen).toLocaleDateString('es-AR')}
                                            </p>
                                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">última vez</p>
                                        </div>
                                    )}
                                </div>
                                <div className="p-8 pt-6 h-52">
                                    <UserActivityChart data={userActivity.weeklyData} />
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center justify-center gap-3 p-12 text-zinc-400">
                                <Search className="w-5 h-5" />
                                <span className="text-sm font-medium">No se encontró ningún usuario para &ldquo;{userQuery}&rdquo;</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Global Average Chart */}
                <div className="admin-chart-card p-8 rounded-3xl bg-zinc-900/20 border border-white/5 backdrop-blur-sm min-h-[380px] flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-lg font-bold text-white">Promedio de Entradas por Usuario</h3>
                            <p className="text-xs text-zinc-400 mt-1">Entradas por usuario activo — últimas 12 semanas</p>
                        </div>
                        <div className="px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 bg-violet-500/10 border border-violet-500/20 text-violet-400">
                            <BarChart2 className="w-3 h-3" />
                            Promedio
                        </div>
                    </div>
                    <div className="flex-1">
                        <ActivityAverageChart data={activityData.data} />
                    </div>
                </div>
            </div>

            <AdminAnimations selector=".admin-metric-card" animation={{ y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }} />
            <AdminAnimations selector=".admin-chart-card" animation={{ scale: 0.95, opacity: 0, duration: 1, stagger: 0.2, delay: 0.4, ease: 'power2.out' }} />
        </div>
    )
}
