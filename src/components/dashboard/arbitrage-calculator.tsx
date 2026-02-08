'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowRightLeft, TrendingUp, AlertTriangle, Check, ChevronsUpDown, Info, Edit2 } from 'lucide-react'
import { usePrices } from '@/context/price-context'
import { formatCurrency } from '@/lib/finance'
import { CEDEARS } from '@/lib/cedears'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ArbitrageCalculator() {
    const { dolarRates } = usePrices()
    const [open, setOpen] = useState(false)
    const [selectedTicker, setSelectedTicker] = useState<string>('')
    const [localPrice, setLocalPrice] = useState<string>('')
    const [conversionRatio, setConversionRatio] = useState<string>('1')
    const [usaPrice, setUsaPrice] = useState<string>('')
    const [isManualRatio, setIsManualRatio] = useState(false)

    const handleSelect = (ticker: string) => {
        const cedear = CEDEARS.find(c => c.ticker === ticker)
        setSelectedTicker(ticker)
        if (cedear) {
            setConversionRatio(cedear.ratio.toString())
            setIsManualRatio(false)
        }
        setOpen(false)
    }

    const calculateArbitrage = () => {
        const local = parseFloat(localPrice)
        const ratio = parseFloat(conversionRatio)
        const usa = parseFloat(usaPrice)

        if (!local || !ratio || !usa) return null

        const impliedRate = (local * ratio) / usa
        const mep = dolarRates?.bolsa?.venta || 0
        const ccl = dolarRates?.contadoconliqui?.venta || 0

        const gap = ccl ? ((impliedRate - ccl) / ccl) * 100 : 0

        return { impliedRate, gap, mep, ccl }
    }

    const result = useMemo(calculateArbitrage, [localPrice, conversionRatio, usaPrice, dolarRates])

    return (
        <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <ArrowRightLeft className="w-5 h-5 text-emerald-500" />
                    Calculadora de Arbitraje
                </CardTitle>
                <CardDescription>
                    Descubrí si estás comprando dólares "baratos" o "caros" al operar CEDEARs.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                    {/* Top Section: Inputs */}
                    <div className="space-y-4">
                        <div className="space-y-2 flex flex-col">
                            <Label>Activo (CEDEAR)</Label>
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={open}
                                        className="w-full justify-between bg-black/50 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white"
                                    >
                                        {selectedTicker
                                            ? CEDEARS.find((c) => c.ticker === selectedTicker)?.ticker + " - " + CEDEARS.find((c) => c.ticker === selectedTicker)?.name
                                            : "Selecciona un activo o busca..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0 bg-zinc-950 border-zinc-800">
                                    <Command className="bg-transparent">
                                        <CommandInput placeholder="Buscar CEDEAR..." className="text-white" />
                                        <CommandList>
                                            <CommandEmpty>No encontrado.</CommandEmpty>
                                            <CommandGroup>
                                                {CEDEARS.map((cedear) => (
                                                    <CommandItem
                                                        key={cedear.ticker}
                                                        value={cedear.ticker}
                                                        onSelect={() => handleSelect(cedear.ticker)}
                                                        className="text-zinc-300 aria-selected:bg-zinc-800 aria-selected:text-white"
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedTicker === cedear.ticker ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {cedear.ticker} <span className="ml-2 text-xs text-zinc-500 truncate">{cedear.name}</span>
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* Ratio Logic: Hide if automatic, show badge with edit */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="flex items-center gap-2">
                                    Ratio de Conversión
                                    <TooltipProvider>
                                        <Tooltip delayDuration={300}>
                                            <TooltipTrigger>
                                                <Info className="w-3 h-3 text-zinc-500 cursor-help" />
                                            </TooltipTrigger>
                                            <TooltipContent className="bg-zinc-800 border-zinc-700 text-zinc-300 max-w-[200px]">
                                                <p>Cuántos CEDEARs equivalen a 1 acción real en EE.UU.</p>
                                                <p className="mt-1 text-xs opacity-70">Ej: Apple es 10:1. Necesitas 10 CEDEARs para tener 1 acción.</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </Label>
                                {!isManualRatio && selectedTicker && (
                                    <button
                                        onClick={() => setIsManualRatio(true)}
                                        className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                                    >
                                        <Edit2 className="w-3 h-3" /> Editar
                                    </button>
                                )}
                            </div>

                            {!isManualRatio && selectedTicker ? (
                                <div className="h-10 px-3 py-2 rounded-md border border-zinc-800 bg-black/30 flex items-center justify-between text-sm text-zinc-400 cursor-not-allowed opacity-80">
                                    <span>{conversionRatio}:1 (Automático)</span>
                                    <Check className="w-4 h-4 text-emerald-500" />
                                </div>
                            ) : (
                                <Input
                                    type="number"
                                    placeholder="Ej: 10"
                                    value={conversionRatio}
                                    onChange={(e) => {
                                        setConversionRatio(e.target.value)
                                        setIsManualRatio(true)
                                    }}
                                    className="bg-black/50 border-zinc-800 text-zinc-300"
                                />
                            )}
                            {!selectedTicker && !isManualRatio && (
                                <p className="text-[10px] text-zinc-500">Se completará automáticamente al elegir un activo.</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Precio en Pesos (ARS)</Label>
                                <Input
                                    type="number"
                                    placeholder="Precio Local"
                                    value={localPrice}
                                    onChange={(e) => setLocalPrice(e.target.value)}
                                    className="bg-black/50 border-zinc-800"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Precio en Dólares (USA)</Label>
                                <Input
                                    type="number"
                                    placeholder="Precio USA"
                                    value={usaPrice}
                                    onChange={(e) => setUsaPrice(e.target.value)}
                                    className="bg-black/50 border-zinc-800"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Visualization */}
                    <div className="flex flex-col justify-center">
                        {!result ? (
                            <div className="h-full flex flex-col items-center justify-center p-6 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-600 bg-white/[0.02] min-h-[200px]">
                                <ArrowRightLeft className="w-8 h-8 opacity-20 mb-3" />
                                <p className="text-sm">Ingresá los precios para analizar.</p>
                            </div>
                        ) : (
                            <div className="p-6 rounded-xl bg-black/40 border border-zinc-800 space-y-6 animate-in fade-in duration-500">
                                <div>
                                    <p className="text-sm text-zinc-400 mb-1 font-medium">Tu Dólar de Compra (Implícito)</p>
                                    <div className="flex flex-col gap-2">
                                        <span className={`text-2xl lg:text-3xl font-bold font-mono tracking-tight whitespace-nowrap overflow-hidden text-ellipsis ${result.gap < 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            ${formatCurrency(result.impliedRate, 'ARS').replace('$', '')}
                                        </span>
                                        <div className="flex">
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${result.gap < 0
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                                }`}>
                                                {result.gap > 0 ? '+' : ''}{result.gap.toFixed(2)}% vs CCL
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 pt-4 border-t border-white/5">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-zinc-500">Dólar CCL (Referencia)</span>
                                        <span className="text-zinc-300 font-mono">${result.ccl.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-zinc-500">Dólar MEP</span>
                                        <span className="text-zinc-300 font-mono">${result.mep.toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className={`p-4 rounded-lg flex gap-3 text-sm ${result.gap < -1.5
                                    ? 'bg-emerald-950/30 text-emerald-300 border border-emerald-900/50'
                                    : result.gap > 1.5
                                        ? 'bg-rose-950/30 text-rose-300 border border-rose-900/50'
                                        : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                                    }`}>
                                    {result.gap < -1.5 ? <TrendingUp className="w-5 h-5 shrink-0" /> : result.gap > 1.5 ? <AlertTriangle className="w-5 h-5 shrink-0" /> : <div className="w-5" />}
                                    <div>
                                        <p className="font-bold mb-1">
                                            {result.gap < -1.5 ? 'Oportunidad de Arbitraje' : result.gap > 1.5 ? 'Sobreprecio Detectado' : 'Precio de Mercado'}
                                        </p>
                                        <p className="opacity-90 leading-relaxed text-xs">
                                            {result.gap < -1.5
                                                ? `Estás comprando dólares baratos a $${result.impliedRate.toFixed(0)}.`
                                                : result.gap > 1.5
                                                    ? `Estás pagando caros los dólares ($${result.impliedRate.toFixed(0)}).`
                                                    : 'Precio alineado.'
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
