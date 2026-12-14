'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Search } from 'lucide-react'
import { normalizeSearch } from '@/lib/dashboard-presenter'

export interface BlogIndexEntry {
    slug: string
    title: string
    description: string
    date: string
    dateISO: string
    category: string
    readingTime: string
    keywords: string[]
}

export function BlogIndexClient({ posts }: { posts: BlogIndexEntry[] }) {
    const [selectedCategory, setSelectedCategory] = useState<string>('Todos')
    const [query, setQuery] = useState('')

    const categories = useMemo(() => {
        const set = new Set<string>()
        posts.forEach((p) => set.add(p.category))
        return ['Todos', ...Array.from(set)]
    }, [posts])

    const filtered = useMemo(() => {
        const q = normalizeSearch(query).trim()
        return posts.filter((p) => {
            if (selectedCategory !== 'Todos' && p.category !== selectedCategory) return false
            if (!q) return true
            const hay = normalizeSearch(`${p.title} ${p.description} ${p.category} ${p.keywords.join(' ')}`)
            return hay.includes(q)
        })
    }, [posts, selectedCategory, query])

    const leadPost = filtered[0] ?? null
    const secondaryPosts = filtered.slice(1)

    return (
        <div className="space-y-10">
            {/* Barra de filtros y búsqueda */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--pv2-line)]">
                <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => {
                        const active = selectedCategory === cat
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3.5 py-1.5 rounded-full text-xs transition-colors cursor-pointer border ${
                                    active
                                        ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                        : 'bg-transparent text-[var(--pv2-muted)] border-[var(--pv2-line)] hover:border-white/20 hover:text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                {cat}
                            </button>
                        )
                    })}
                </div>

                <div className="relative w-full md:w-64">
                    <Search
                        className="w-3.5 h-3.5 text-[var(--pv2-faint)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Buscar artículos"
                        placeholder="Buscar por tema o métrica…"
                        className="w-full min-h-[38px] rounded-xl bg-[#101312] border border-[var(--pv2-line)] pl-9 pr-3.5 py-1.5 text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                    />
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="pv2-dash-panel p-10 text-center space-y-2">
                    <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                        No encontramos artículos con ese filtro
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedCategory('Todos')
                            setQuery('')
                        }}
                        className="text-xs font-medium text-[var(--pv2-accent)] hover:underline cursor-pointer"
                    >
                        Restablecer filtros
                    </button>
                </div>
            ) : (
                <>
                    {/* Ensayo destacado principal */}
                    {leadPost && (
                        <Link
                            href={`/blog/${leadPost.slug}`}
                            className="pv2-dash-stage group block p-6 sm:p-9 hover:border-white/[0.2] transition-colors"
                        >
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                                <div className="lg:col-span-8 space-y-4">
                                    <div className="flex flex-wrap items-center gap-3 pv2-mono text-[11px]">
                                        <span className="text-[var(--pv2-accent)] font-semibold uppercase tracking-[0.1em]">
                                            {leadPost.category}
                                        </span>
                                        <span className="text-[var(--pv2-faint)]">/</span>
                                        <time dateTime={leadPost.dateISO} className="text-[var(--pv2-muted)]">
                                            {leadPost.date}
                                        </time>
                                        <span className="text-[var(--pv2-faint)]">/</span>
                                        <span className="text-[var(--pv2-faint)]">{leadPost.readingTime}</span>
                                    </div>

                                    <h2 className="pv2-editorial text-3xl sm:text-4xl text-[var(--pv2-ink-strong)] leading-[1.12] tracking-[-0.02em] group-hover:text-white transition-colors">
                                        {leadPost.title}
                                    </h2>

                                    <p className="text-sm sm:text-base text-[var(--pv2-muted)] leading-relaxed max-w-2xl">
                                        {leadPost.description}
                                    </p>
                                </div>

                                <div className="lg:col-span-4 flex flex-col justify-between gap-5 lg:border-l lg:border-[var(--pv2-line)] lg:pl-7">
                                    <div className="flex flex-wrap gap-1.5">
                                        {leadPost.keywords.slice(0, 4).map((kw) => (
                                            <span
                                                key={kw}
                                                className="pv2-mono text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-[var(--pv2-line)] text-[var(--pv2-muted)]"
                                            >
                                                {kw}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors">
                                        <span>Leer ensayo completo</span>
                                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    )}

                    {/* Grilla editorial asimétrica */}
                    {secondaryPosts.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {secondaryPosts.map((post, idx) => {
                                const wide = idx === 0 && secondaryPosts.length >= 3
                                return (
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        key={post.slug}
                                        className={`pv2-dash-panel group p-6 flex flex-col justify-between gap-6 hover:border-white/[0.18] transition-colors ${
                                            wide ? 'md:col-span-2' : ''
                                        }`}
                                    >
                                        <div className="space-y-3.5">
                                            <div className="flex items-center justify-between gap-2 pv2-mono text-[11px]">
                                                <span className="text-[var(--pv2-champagne)] uppercase tracking-[0.08em]">
                                                    {post.category}
                                                </span>
                                                <span className="text-[var(--pv2-faint)]">{post.readingTime}</span>
                                            </div>

                                            <h3
                                                className={`pv2-editorial text-[var(--pv2-ink-strong)] leading-snug group-hover:text-white transition-colors ${
                                                    wide ? 'text-2xl sm:text-[26px]' : 'text-xl'
                                                }`}
                                            >
                                                {post.title}
                                            </h3>

                                            <p className="text-sm text-[var(--pv2-muted)] leading-relaxed line-clamp-3">
                                                {post.description}
                                            </p>
                                        </div>

                                        <div className="pt-4 border-t border-[var(--pv2-line)] flex items-center justify-between text-xs">
                                            <time dateTime={post.dateISO} className="pv2-mono text-[11px] text-[var(--pv2-faint)]">
                                                {post.date}
                                            </time>
                                            <span className="inline-flex items-center gap-1 font-medium text-[var(--pv2-accent)]">
                                                <span>Leer</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                            </span>
                                        </div>
                                    </Link>
                                )
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
