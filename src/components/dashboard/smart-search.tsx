'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, Loader2, ServerCog, PlusCircle, ChevronDown, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDebounce } from '@/hooks/use-debounce'
import { AssetLogo } from '@/components/ui/asset-logo'
import { Input } from '@/components/ui/input'
import { CreateFundModal } from './create-fund-modal'
import { EXCHANGE_LIST, type ExchangeId } from '@/lib/exchanges'

export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' | 'FUND';
    exchange?: string;
    fundId?: string;
    assets?: any[];
}

interface SmartSearchProps {
    onSelect: (asset: MarketAsset) => void;
    defaultValue?: string;
    filterType?: string;
    clearOnSelect?: boolean;
}

const MAGNIFICENT_SEVEN: MarketAsset[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', type: 'STOCK' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', type: 'STOCK' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'STOCK' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', type: 'STOCK' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', type: 'STOCK' },
    { symbol: 'META', name: 'Meta Platforms, Inc.', type: 'STOCK' },
    { symbol: 'TSLA', name: 'Tesla, Inc.', type: 'STOCK' },
]

const CRYPTO_DEFAULTS: MarketAsset[] = [
    { symbol: 'BINANCE:BTCUSDT', name: 'Bitcoin', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:ETHUSDT', name: 'Ethereum', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:SOLUSDT', name: 'Solana', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:BNBUSDT', name: 'BNB', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:XRPUSDT', name: 'XRP', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:PAXGUSDT', name: 'PAX Gold (Oro tokenizado)', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:XAUTUSDT', name: 'Tether Gold (Oro tokenizado)', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:ADAUSDT', name: 'Cardano', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:AVAXUSDT', name: 'Avalanche', type: 'CRYPTO', exchange: 'Binance' },
    { symbol: 'BINANCE:DOTUSDT', name: 'Polkadot', type: 'CRYPTO', exchange: 'Binance' },
]

const COMMODITY_DEFAULTS: MarketAsset[] = [
    { symbol: 'GLD', name: 'SPDR Gold Shares ETF', type: 'STOCK' },
    { symbol: 'IAU', name: 'iShares Gold Trust ETF', type: 'STOCK' },
    { symbol: 'SLV', name: 'iShares Silver Trust ETF', type: 'STOCK' },
    { symbol: 'USO', name: 'United States Oil Fund ETF', type: 'STOCK' },
    { symbol: 'UNG', name: 'United States Natural Gas Fund', type: 'STOCK' },
    { symbol: 'URA', name: 'Global X Uranium ETF', type: 'STOCK' },
    { symbol: 'URNM', name: 'Sprott Uranium Miners ETF', type: 'STOCK' },
    { symbol: 'GDX', name: 'VanEck Gold Miners ETF', type: 'STOCK' },
    { symbol: 'GDXJ', name: 'VanEck Junior Gold Miners ETF', type: 'STOCK' },
    { symbol: 'DBO', name: 'Invesco DB Oil Fund', type: 'STOCK' },
]

const EXCHANGE_TYPE_LABEL: Record<string, string> = {
    binance: 'CeFi · Spot',
    coinbase: 'CeFi · Spot',
    kraken: 'CeFi · Spot',
    bitstamp: 'CeFi · Spot',
    bybit: 'CeFi · Spot',
    okx: 'CeFi · Spot',
    bingx: 'CeFi · Spot + Futuros',
    defi: 'DeFi · DEX',
}

function ExchangeLogo({ domain, color, size = 18 }: { domain: string; color: string; size?: number }) {
    const [failed, setFailed] = useState(false)
    const src = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`

    if (failed) {
        return (
            <span
                style={{ width: size, height: size, backgroundColor: color + '33', border: `1.5px solid ${color}66` }}
                className="rounded-md flex-shrink-0 inline-flex items-center justify-center text-[8px] font-black"
            >
                <span style={{ color }}>{domain[0].toUpperCase()}</span>
            </span>
        )
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt=""
            width={size}
            height={size}
            onError={() => setFailed(true)}
            style={{ width: size, height: size }}
            className="rounded-md flex-shrink-0 object-contain"
        />
    )
}

function ExchangeDropdown({ selected, onSelect }: { selected: ExchangeId; onSelect: (id: ExchangeId) => void }) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const selectedConfig = EXCHANGE_LIST.find(e => e.id === selected)!

    const close = useCallback(() => setOpen(false), [])

    useEffect(() => {
        if (!open) return
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) close()
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [open, close])

    return (
        <div ref={ref} className="relative border-b border-[var(--widget-border)] bg-zinc-900/40">
            {/* Trigger */}
            <button
                type="button"
                onMouseDown={e => { e.preventDefault(); setOpen(o => !o) }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-zinc-800/40 transition-colors group"
            >
                <ExchangeLogo domain={selectedConfig.domain} color={selectedConfig.color} size={16} />
                <span className="text-[11px] font-bold text-zinc-300 group-hover:text-white transition-colors">
                    {selectedConfig.name}
                </span>
                <span className="text-[10px] text-zinc-400 font-medium">
                    {EXCHANGE_TYPE_LABEL[selected]}
                </span>
                <ChevronDown className={`w-3 h-3 text-zinc-400 ml-auto transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -4, scaleY: 0.95 }}
                        animate={{ opacity: 1, y: 0, scaleY: 1 }}
                        exit={{ opacity: 0, y: -4, scaleY: 0.95 }}
                        transition={{ duration: 0.15 }}
                        style={{ transformOrigin: 'top' }}
                        className="absolute left-0 right-0 top-full z-50 bg-zinc-950 border border-[var(--widget-border)] rounded-b-xl shadow-2xl overflow-hidden"
                    >
                        <div className="grid grid-cols-2 gap-px bg-zinc-800/40 p-px">
                            {EXCHANGE_LIST.map(ex => (
                                <button
                                    key={ex.id}
                                    type="button"
                                    onMouseDown={e => { e.preventDefault(); onSelect(ex.id); setOpen(false) }}
                                    className={`flex items-center gap-2.5 px-3 py-2.5 text-left transition-all bg-zinc-950 hover:bg-zinc-900 ${
                                        selected === ex.id ? 'bg-zinc-900/80' : ''
                                    }`}
                                >
                                    <ExchangeLogo domain={ex.domain} color={ex.color} size={20} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[11px] font-bold text-zinc-200 leading-tight">{ex.name}</p>
                                        <p className="text-[9px] text-zinc-400 font-medium truncate leading-tight mt-0.5">
                                            {EXCHANGE_TYPE_LABEL[ex.id]}
                                        </p>
                                    </div>
                                    {selected === ex.id && (
                                        <Check className="w-3 h-3 flex-shrink-0" style={{ color: ex.color }} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export function SmartSearch({ onSelect, defaultValue = '', filterType, clearOnSelect = false }: SmartSearchProps) {
    const formatSymbolDisplay = (sym: string, type?: string) => {
        if (type === 'CRYPTO') {
            const withoutPrefix = sym.replace(/^[A-Z0-9]+:/, '')

            // BingX NCCO/NCFX futures — mostrar shorthand legible
            if (withoutPrefix.startsWith('NCCO') || withoutPrefix.startsWith('NCFX')) {
                const base = withoutPrefix
                    .replace(/^NCCO|^NCFX/, '')
                    .replace(/2USD.*$|2JPY.*$/, '')
                    .replace(/^7241|^724/, '')
                    .replace(/^1/, '')
                const labelMap: Record<string, string> = {
                    'GOLD': 'XAU', 'XAG': 'XAG', 'OILWTI': 'WTI', 'OILBRENT': 'BRENT',
                    'NATURALGAS': 'GAS', 'NATGAS': 'GAS', 'COPPER': 'CU', 'PLATINUM': 'XPT',
                    'PALLADIUM': 'XPD', 'NICKEL': 'NI', 'ZINC': 'ZN', 'WHEAT': 'WHEAT',
                    'SOYBEANS': 'SOY', 'COCOA': 'COCOA', 'SUGAR': 'SB', 'COFFEE': 'KC',
                    'COTTON': 'CT', 'LEAD': 'LEAD', 'ALUMINIUM': 'ALU', 'HEATINGOIL': 'HO',
                }
                return `${labelMap[base] ?? base}/USDT`
            }

            // Formato con guion (BTC-USDT, BTC-USD) → slash
            if (withoutPrefix.includes('-')) {
                return withoutPrefix.replace('-', '/')
            }

            // Sufijo concatenado (BTCUSDT → BTC/USDT, XBTUSD → XBT/USD)
            if (withoutPrefix.endsWith('USDT')) return withoutPrefix.slice(0, -4) + '/USDT'
            if (withoutPrefix.endsWith('USD') && withoutPrefix.length > 3) return withoutPrefix.slice(0, -3) + '/USD'
            return withoutPrefix
        }
        return sym
    }

    const [query, setQuery] = useState('')
    const [results, setResults] = useState<MarketAsset[]>(MAGNIFICENT_SEVEN)
    const [userFunds, setUserFunds] = useState<MarketAsset[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isFocused, setIsFocused] = useState(false)
    const [isFundModalOpen, setIsFundModalOpen] = useState(false)
    const [selectedExchange, setSelectedExchange] = useState<ExchangeId>('binance')

    const debouncedQuery = useDebounce(query, 300)
    const fetchIdRef = useRef(0)

    // Load User Funds
    useEffect(() => {
        let mounted = true;
        const loadFunds = async () => {
            try {
                const res = await fetch('/api/market/funds');
                if (res.ok && mounted) {
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        setUserFunds(data);
                    }
                }
            } catch (e) {
                console.error('Failed to load funds', e);
            }
        };
        loadFunds();
        return () => { mounted = false; };
    }, [isFocused]);

    useEffect(() => {
        if (!isFocused) return;

        const fetchResults = async () => {
            // Sin query — sugerencias por defecto
            if (!debouncedQuery || debouncedQuery.length < 1) {
                let defaultOptions: MarketAsset[]
                if (filterType === 'CRYPTO') {
                    const { EXCHANGES } = await import('@/lib/exchanges')
                    const prefix = EXCHANGES[selectedExchange]?.symbolPrefix ?? 'BINANCE:'
                    defaultOptions = CRYPTO_DEFAULTS.map(a => ({
                        ...a,
                        symbol: a.symbol.replace('BINANCE:', prefix),
                        exchange: EXCHANGES[selectedExchange]?.name ?? a.exchange,
                    }))
                } else if (filterType === 'STOCK') {
                    defaultOptions = [...COMMODITY_DEFAULTS, ...MAGNIFICENT_SEVEN]
                } else if (filterType && filterType !== 'FIAT') {
                    defaultOptions = MAGNIFICENT_SEVEN.filter(a => a.type === filterType)
                } else {
                    defaultOptions = MAGNIFICENT_SEVEN
                }
                setResults([...(filterType !== 'FIAT' ? userFunds : []), ...defaultOptions]);
                return
            }

            // Normalizar query para la API de búsqueda:
            // "XAG/USDT" → "XAG" (extraer base si la segunda parte es un quote asset conocido)
            // "BTC USDT" → "BTCUSDT" (colapsar espacios)
            // "bitcoin" → "bitcoin" (sin cambios)
            const KNOWN_QUOTES = new Set(['USDT', 'USD', 'BTC', 'ETH', 'BNB', 'BUSD', 'USDC', 'EUR', 'GBP'])
            let apiQuery = debouncedQuery.trim()
            const slashIdx = apiQuery.indexOf('/')
            if (slashIdx > 0) {
                const base = apiQuery.slice(0, slashIdx).toUpperCase()
                const quote = apiQuery.slice(slashIdx + 1).toUpperCase()
                apiQuery = KNOWN_QUOTES.has(quote) ? base : apiQuery.replace('/', '')
            } else {
                apiQuery = apiQuery.replace(/\s+/g, '')
            }

            const fetchId = ++fetchIdRef.current
            setIsLoading(true)
            try {
                const typeParam = filterType && filterType !== 'FIAT' ? `&type=${filterType}` : ''
                const exchangeParam = filterType === 'CRYPTO' ? `&exchange=${selectedExchange}` : ''
                const res = await fetch(`/api/market/search?q=${encodeURIComponent(apiQuery)}${typeParam}${exchangeParam}`)
                const data = await res.json()

                if (fetchId !== fetchIdRef.current) return // fetch obsoleto, ignorar

                const validApiResults = Array.isArray(data) ? data : []
                const lq = debouncedQuery.toLowerCase()
                const matchedFunds = userFunds.filter(f =>
                    f.symbol.toLowerCase().includes(lq) || f.name.toLowerCase().includes(lq)
                )
                setResults([...matchedFunds, ...validApiResults])
            } catch (error) {
                console.error("Search fetch error:", error)
                if (fetchId === fetchIdRef.current) {
                    const lq = debouncedQuery.toLowerCase()
                    setResults(userFunds.filter(f => f.symbol.toLowerCase().includes(lq)))
                }
            } finally {
                if (fetchId === fetchIdRef.current) setIsLoading(false)
            }
        }

        fetchResults()
    }, [debouncedQuery, isFocused, filterType, userFunds, selectedExchange])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value)
    }

    const handleFocus = () => {
        setIsFocused(true)
        setQuery('')
    }

    const containerVariants = {
        hidden: { opacity: 0, height: 0 },
        show: {
            opacity: 1,
            height: "auto",
            transition: {
                height: { duration: 0.4 },
                staggerChildren: 0.1,
            },
        },
        exit: {
            opacity: 0,
            height: 0,
            transition: {
                height: { duration: 0.3 },
                opacity: { duration: 0.2 },
            },
        },
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.3 },
        },
        exit: {
            opacity: 0,
            y: -10,
            transition: { duration: 0.2 },
        },
    }

    return (
        <div className="w-full relative mx-auto">
            <div className="relative">
                <Input
                    type="text"
                    placeholder={
                        filterType === 'CRYPTO'
                            ? 'Busca cripto (ej: Bitcoin, PAXG, Ethereum...)'
                            : filterType === 'STOCK'
                            ? 'Busca activo (ej: Apple, GLD, SLV, URA...)'
                            : 'Busca un activo (ej: Apple, Bitcoin, CVX...)'
                    }
                    value={query}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                    className="pl-[var(--space-10)] pr-10 py-5 text-sm uppercase font-mono tracking-widest text-white shadow-none"
                    autoComplete="off"
                    spellCheck="false"
                />
                <div className="absolute left-[var(--space-3)] top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] flex items-center justify-center w-5 h-5 pointer-events-none">
                    <AnimatePresence mode="popLayout">
                        {isLoading ? (
                            <motion.div
                                key="loading"
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                            </motion.div>
                        ) : query.length > 0 ? (
                            <motion.div
                                key="server"
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ServerCog className="w-4 h-4 text-zinc-400" />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="search"
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Search className="w-4 h-4 text-zinc-400" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="w-full absolute top-[105%] left-0 right-0 z-50">
                <AnimatePresence>
                    {isFocused && (
                        <motion.div
                            className="w-full border rounded-xl overflow-hidden border-[var(--widget-border)] bg-zinc-950 shadow-[var(--shadow-xl)] mt-1"
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            exit="exit"
                        >
                            {/* Exchange selector — dropdown, solo para Criptoactivos */}
                            {filterType === 'CRYPTO' && (
                                <ExchangeDropdown
                                    selected={selectedExchange}
                                    onSelect={id => { setSelectedExchange(id); setQuery(''); }}
                                />
                            )}

                            {results.length > 0 ? (
                                <motion.ul className="max-h-64 overflow-y-auto divide-y divide-[var(--widget-border)] pointer-events-auto custom-scrollbar">
                                    
                                    {(!debouncedQuery && filterType !== 'FIAT') && (
                                        <>
                                            <div className="px-4 py-2 bg-zinc-900/80 sticky top-0 z-10 text-[10px] font-bold text-zinc-400 tracking-widest uppercase border-b border-[var(--widget-border)] backdrop-blur-md">
                                                Tus Fondos
                                            </div>
                                            {userFunds.length === 0 && (
                                                <div className="px-4 py-3 text-xs text-zinc-400 italic text-center">
                                                    No tienes fondos creados aún.
                                                </div>
                                            )}
                                            {userFunds.map((asset, index) => (
                                                <motion.li
                                                    key={`fund-${asset.symbol}-${index}`}
                                                    className="px-4 py-3 flex items-center justify-between hover:bg-zinc-800/50 cursor-pointer group transition-colors"
                                                    variants={itemVariants}
                                                    layout
                                                    onClick={() => {
                                                        onSelect(asset)
                                                        if (clearOnSelect) {
                                                            setQuery("")
                                                        } else {
                                                            setQuery(formatSymbolDisplay(asset.symbol, asset.type))
                                                        }
                                                        setIsFocused(false)
                                                    }}
                                                    onMouseDown={(e) => e.preventDefault()}
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <AssetLogo symbol={asset.symbol} type={asset.type} className="w-8 h-8 flex-shrink-0 rounded-lg shadow-sm" />
                                                        <div className="flex flex-col items-start truncate min-w-0">
                                                            <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                                                                {formatSymbolDisplay(asset.symbol, asset.type)}
                                                            </span>
                                                            <span className="text-xs text-[var(--text-tertiary)] truncate max-w-[200px] md:max-w-xs">
                                                                {asset.name}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 pl-2">
                                                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 rounded transition-colors">
                                                            FONDO
                                                        </span>
                                                    </div>
                                                </motion.li>
                                            ))}
                                            
                                            <div 
                                                onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    setIsFundModalOpen(true);
                                                    setIsFocused(false);
                                                }}
                                                className="px-4 py-3 flex items-center justify-center bg-zinc-900/30 hover:bg-zinc-800 cursor-pointer group transition-colors text-xs font-bold text-zinc-400 hover:text-emerald-400 mb-2 border-b border-[var(--widget-border)]"
                                            >
                                                <PlusCircle className="w-4 h-4 mr-2" />
                                                NUEVO FONDO DE INVERSIÓN
                                            </div>

                                            {(!filterType || filterType !== 'FUND') && (
                                                <div className="px-4 py-2 bg-zinc-900/80 sticky top-0 z-10 text-[10px] font-bold text-zinc-400 tracking-widest uppercase border-b border-[var(--widget-border)] backdrop-blur-md">
                                                    {filterType === 'CRYPTO'
                                                        ? 'Populares + Commodities Tokenizadas'
                                                        : filterType === 'STOCK'
                                                        ? 'Commodities + Las 7 Magníficas'
                                                        : 'Las 7 Magníficas'}
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {/* Normal map for search or default items not rendered above */}
                                    {results.filter(a => debouncedQuery ? true : a.type !== 'FUND').map((asset, index) => (
                                        <motion.li
                                            key={`${asset.symbol}-${index}`}
                                            className="px-4 py-3 flex items-center justify-between hover:bg-[var(--btn-bg-hover)] cursor-pointer group transition-colors"
                                            variants={itemVariants}
                                            layout
                                            onClick={() => {
                                                onSelect(asset)
                                                if (clearOnSelect) {
                                                    setQuery("")
                                                } else {
                                                    setQuery(formatSymbolDisplay(asset.symbol, asset.type))
                                                }
                                                setIsFocused(false)
                                            }}
                                            onMouseDown={(e) => {
                                                e.preventDefault()
                                            }}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <AssetLogo symbol={asset.symbol} type={asset.type} className="w-8 h-8 flex-shrink-0 rounded-lg shadow-sm" />
                                                <div className="flex flex-col items-start truncate min-w-0">
                                                    <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                                                        {formatSymbolDisplay(asset.symbol, asset.type)}
                                                    </span>
                                                    <span className="text-xs text-[var(--text-tertiary)] truncate max-w-[200px] md:max-w-xs">
                                                        {asset.name}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 pl-2">
                                                <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border transition-colors ${asset.type === 'FUND' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-[var(--text-tertiary)] border-[var(--widget-border)] group-hover:border-emerald-400/30 group-hover:text-emerald-400'}`}>
                                                    {asset.type}
                                                </span>
                                            </div>
                                        </motion.li>
                                    ))}
                                </motion.ul>
                            ) : (
                                <div className="p-6 text-center text-sm text-[var(--text-tertiary)]">
                                    No se encontraron activos para "{query}"
                                </div>
                            )}

                            <div className="px-4 py-2 border-t border-[var(--widget-border)] bg-black/20">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                    <span>{debouncedQuery.length > 0 ? 'Resultados del Mercado' : 'Populares'}</span>
                                    <span>ESC para cerrar</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <CreateFundModal 
                open={isFundModalOpen} 
                onOpenChange={setIsFundModalOpen}
                onCreated={() => {
                    setQuery('');
                    setIsFocused(true);
                }}
            />
        </div>
    )
}
