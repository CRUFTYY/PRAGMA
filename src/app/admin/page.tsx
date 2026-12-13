import {
    getAdminMetrics,
    getUserGrowthData,
    getRevenueHistoryData,
    getActivityAverageData,
    getUserActivityDetail,
} from './queries'
import {
    Activity,
    ArrowUpRight,
    BarChart2,
    DollarSign,
    Palette,
    Search,
    Star,
    TrendingUp,
    type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { UserGrowthChart } from './user-growth-chart'
import { RevenueChart } from './revenue-chart'
import { ActivityAverageChart, UserActivityChart } from './activity-chart'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default async function AdminDashboardPage({
    searchParams,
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
        icon: LucideIcon
        accentClass: string
        subValue?: string
    }

    const revenueCards: MetricCard[] = Object.entries(metrics.revenue).map(([currency, amount]) => ({
        name: `Ganancias (${currency})`,
        value: `${currency === 'ARS' ? '$' : `${currency} `}${amount.toLocaleString('es-AR')}`,
        icon: TrendingUp,
        accentClass: currency === 'ARS' ? 'text-[var(--pv2-champagne)]' : 'text-[var(--pv2-positive)]',
    }))

    const cards: MetricCard[] = [
        {
            name: 'Usuarios Activos (15m)',
            value: metrics.activeUsers,
            icon: Activity,
            accentClass: 'text-[var(--pv2-positive)]',
        },
        ...revenueCards,
        {
            name: 'Ventas Totales',
            value: metrics.totalSales,
            icon: DollarSign,
            accentClass: 'text-[var(--pv2-ink-strong)]',
        },
        {
            name: 'Premium / Total',
            value: `${metrics.proCount} / ${metrics.totalUsers}`,
            icon: Star,
            subValue: `${metrics.premiumRatio.toFixed(1)}% conversión`,
            accentClass: 'text-[var(--pv2-champagne)]',
        },
    ]

    return (
        <div className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Panel Ejecutivo
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Métricas operativas en tiempo real de PRAGMA.investments.
                    </p>
                </div>

                <Link
                    href="/admin/brand"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--pv2-line-strong)] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-[var(--pv2-ink-strong)] transition-colors"
                >
                    <Palette className="w-3.5 h-3.5 text-[var(--pv2-accent)]" aria-hidden="true" />
                    <span>Manual de Marca</span>
                </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div key={card.name} className="pv2-dash-panel p-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-[var(--pv2-muted)]">{card.name}</span>
                            <card.icon className={`w-4 h-4 ${card.accentClass}`} aria-hidden="true" />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className={`pv2-mono text-2xl font-semibold ${card.accentClass}`}>
                                {card.value}
                            </p>
                            {card.subValue && (
                                <span className="pv2-mono text-[11px] text-[var(--pv2-faint)]">
                                    {card.subValue}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Growth Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="pv2-dash-panel p-5 sm:p-6 min-h-[360px] flex flex-col justify-between space-y-5">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Crecimiento de Registros
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">Nuevos usuarios por semana</p>
                        </div>
                        <span
                            className={`pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                userGrowth.growthPct >= 0
                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                    : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                            }`}
                        >
                            <TrendingUp className="w-3 h-3" aria-hidden="true" />
                            {userGrowth.growthPct >= 0 ? '+' : ''}
                            {userGrowth.growthPct}%
                        </span>
                    </div>
                    <UserGrowthChart data={userGrowth.data} />
                </div>

                <div className="pv2-dash-panel p-5 sm:p-6 min-h-[360px] flex flex-col justify-between space-y-5">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Ganancias Netas
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">Evolución semanal por moneda</p>
                        </div>
                        <span
                            className={`pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                revenueHistory.isRecord
                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                    : 'bg-white/[0.05] text-[var(--pv2-muted)] border border-[var(--pv2-line)]'
                            }`}
                        >
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            {revenueHistory.isRecord ? 'Máximo histórico' : 'Últimas 12 sem.'}
                        </span>
                    </div>
                    <RevenueChart data={revenueHistory.data} />
                </div>
            </div>

            {/* Activity Section */}
            <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                            Actividad de Usuarios
                        </h2>
                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                            {activityData.totalEntries.toLocaleString('es-AR')} entradas registradas en las últimas 12 semanas
                        </p>
                    </div>
                    <form action="/admin" className="relative w-full sm:w-80">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--pv2-faint)]" aria-hidden="true" />
                        <input
                            name="uq"
                            defaultValue={userQuery}
                            placeholder="Buscar actividad de un usuario…"
                            className="w-full h-10 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-xl pl-10 pr-4 text-xs sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                        />
                    </form>
                </div>

                {userQuery && (
                    <div className="pv2-dash-panel overflow-hidden">
                        {userActivity ? (
                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-10 w-10 border border-[var(--pv2-line-strong)]">
                                        <AvatarImage src={userActivity.user.avatar_url || ''} />
                                        <AvatarFallback className="bg-black/60 text-[var(--pv2-ink)] text-sm">
                                            {userActivity.user.name?.[0]?.toUpperCase() || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-[var(--pv2-ink-strong)] truncate">{userActivity.user.name}</p>
                                        <p className="text-xs text-[var(--pv2-muted)] truncate">{userActivity.user.email}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="pv2-mono text-xl font-semibold text-[var(--pv2-accent)]">{userActivity.user.totalEntries}</p>
                                        <p className="pv2-mono text-[10px] text-[var(--pv2-faint)] uppercase">entradas totales</p>
                                    </div>
                                    {userActivity.user.lastSeen && (
                                        <div className="text-right shrink-0 hidden md:block">
                                            <p className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                {new Date(userActivity.user.lastSeen).toLocaleDateString('es-AR')}
                                            </p>
                                            <p className="pv2-mono text-[10px] text-[var(--pv2-faint)] uppercase">última vez</p>
                                        </div>
                                    )}
                                </div>
                                <div className="h-52">
                                    <UserActivityChart data={userActivity.weeklyData} />
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-2 p-10 text-[var(--pv2-muted)]">
                                <Search className="w-4 h-4" aria-hidden="true" />
                                <span className="text-xs">No se encontró ningún usuario para &ldquo;{userQuery}&rdquo;</span>
                            </div>
                        )}
                    </div>
                )}

                <div className="pv2-dash-panel p-5 sm:p-6 min-h-[320px] flex flex-col justify-between space-y-5">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Promedio de Entradas por Usuario
                            </h3>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                Entradas por usuario activo — últimas 12 semanas
                            </p>
                        </div>
                        <span className="pv2-mono text-[11px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 bg-white/[0.05] border border-[var(--pv2-line)] text-[var(--pv2-champagne)]">
                            <BarChart2 className="w-3 h-3" aria-hidden="true" />
                            Promedio
                        </span>
                    </div>
                    <ActivityAverageChart data={activityData.data} />
                </div>
            </div>
        </div>
    )
}
