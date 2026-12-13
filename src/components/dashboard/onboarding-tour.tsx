'use client'

import { useEffect, useRef } from 'react'
import { driver, type Driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { completeOnboarding } from '@/app/actions'
import './tour-styles.css'
import { usePathname, useRouter } from 'next/navigation'

interface OnboardingTourProps {
    hasSeenOnboarding?: boolean
    hasPortfolios?: boolean
    hasTransactions?: boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// The OmniRegistry: Single source of truth for every tourable element.
// Ordered logically to dictate the "Next" button flow if the user doesn't click.
// ─────────────────────────────────────────────────────────────────────────────
const OMNI_REGISTRY = [
    // 1. Bienvenida y primer portafolio
    { id: 'tour-welcome', title: 'Bienvenido a PRAGMA', description: 'Tu cockpit patrimonial en USD y ARS con cálculo determinista y cero custodia de fondos.' },
    { id: 'tour-create-portfolio-btn', title: 'Creá tu primer portafolio', description: 'Armá tu primera cuenta (ej. Comitente, Cripto o Retiro) para empezar a registrar movimientos.', side: 'top', align: 'center' },

    // 2. Resumen Principal Obsidian Editorial
    { id: 'tour-net-worth', title: 'Patrimonio Consolidado', description: 'Tu valor neto valuado al segundo junto al rendimiento histórico vs. S&P 500 y tu tarjeta resumen interactiva.', side: 'bottom', align: 'start' },
    { id: 'tour-add-transaction', title: 'Registrar Operación', description: 'Cargá compras, ventas, liquidez o importá planillas CSV desde este botón o usando Ctrl+K / ⌘K.', side: 'bottom' },

    // 3. Flujo de Carga (Modal dinámico)
    { id: 'tour-quick-add-btn', title: 'Carga Rápida', description: 'Ingresá ticker, cantidad y precio en segundos sin salir del tablero.', side: 'top' },
    { id: 'tour-advanced-add-btn', title: 'Operación Completa con Tesis', description: 'Documentá estrategia, horizonte, convicción y nota de respaldo para auditar tus decisiones.', side: 'top' },
    { id: 'tour-asset-search', title: 'Buscador de Activos', description: 'Escribí cualquier ticker (AAPL, AL30D, BTC, SPY) para vincular precios en tiempo real.', side: 'bottom', align: 'start' },
    { id: 'tour-transaction-type', title: 'Tipo de Movimiento', description: 'Elegí compra, venta, dividendo o aporte de liquidez en USD o ARS.', side: 'top' },
    { id: 'tour-quantity-price', title: 'Unidades y Precio', description: 'Si dejás el precio vacío al cargar una operación al día, tomamos la cotización vigente del mercado.', side: 'top' },
    { id: 'tour-add-transaction-submit', title: 'Guardar en Tu Portafolio', description: 'Confirmá para recalcular métricas, exposición cambiaria y radar patrimonial al instante.', side: 'top' },

    { id: 'tour-full-form-portfolio', title: 'Portafolio Destino', description: 'Elegí en qué cuenta se registra la operación.', side: 'top' },
    { id: 'tour-full-form-asset', title: 'Buscador Inteligente', description: 'Encontrá acciones, CEDEARs, bonos soberanos o criptoactivos.', side: 'bottom', align: 'start' },
    { id: 'tour-full-form-submit', title: 'Ejecutar Operación', description: 'Revisá el total valuado y guardá tu operación junto con su tesis.', side: 'top' },

    // 4. Widgets y Subsecciones de Análisis
    { id: 'tour-allocation-chart', title: 'Distribución de Cartera', description: 'Pasá el cursor o tocá cualquier segmento para inspeccionar peso por activo y entrar al mapa de calor.', side: 'left' },
    { id: 'tour-coherence-radar', title: 'Salud Patrimonial', description: 'Tu equilibrio medido en 5 ejes (liquidez, diversificación, riesgo, crecimiento y rentabilidad). Tocá para abrir Riesgo y Simulador.', side: 'top' },
    { id: 'tour-news-feed', title: 'Noticias de Tu Cartera', description: 'Titulares filtrados por tus símbolos. Al tocar una nota se abre el lector editorial de PRAGMA con traductor al español y ajuste tipográfico.', side: 'top' },

    // 5. Navegación lateral por módulo
    { id: 'tour-nav-positions', title: 'Cartera, Bonos y Exposición', description: 'Posiciones activas e históricas, monitor de bonos AR (TIR/paridad), mapa de calor, exposición cambiaria y carga masiva.', side: 'right' },
    { id: 'tour-nav-markets', title: 'Deep Argentina', description: 'Brecha cambiaria histórica, inflación UVA vs. dólar, arbitraje implícito de CEDEARs y calendario de dividendos.', side: 'right' },
    { id: 'tour-nav-analytics', title: 'Riesgo y Simulador', description: 'Sharpe, drawdown, backtesting vs. S&P 500 / BTC, simulador de shocks macro y terminal por activo.', side: 'right' },
    { id: 'tour-nav-audit', title: 'Tesis y Diario de Trading', description: 'Auditá si seguís cumpliendo las razones por las que compraste cada activo y revisá tu disciplina.', side: 'right' },
    { id: 'tour-nav-news', title: 'Lector de Noticias', description: 'Feed completo con fuentes verificadas, filtro por ticker y lector interno con traducción EN → ES.', side: 'right' },
    { id: 'tour-nav-diagnostic', title: 'Diagnóstico Financiero', description: 'Ordenado en 4 pestañas claras: Flujo y Calendario, Movimientos, Billeteras Operativas y Actividad Comercial.', side: 'right' },
    { id: 'tour-nav-leaks', title: 'Detector de Fugas', description: 'Simulá cuánto capital compuesto sacrificarías en gastos recurrentes evitables a 5, 10 y 20 años.', side: 'right' },

    // 6. Deep AR / Riesgo / Diagnóstico anclajes internos
    { id: 'tour-deep-gap', title: 'Brecha Cambiaria', description: 'Seguí Oficial, MEP, CCL y Blue para decidir cuándo dolarizar o arbitrar.', side: 'top' },
    { id: 'tour-deep-arbitrage', title: 'Arbitraje CEDEARs', description: 'Calculá el CCL implícito de cualquier CEDEAR frente al dólar mercado.', side: 'left' },
    { id: 'tour-deep-inflation', title: 'Inflación UVA vs. Dólar', description: 'Compará base 100 qué rindió más en poder adquisitivo durante el período.', side: 'top' },
    { id: 'tour-deep-dividends', title: 'Renta por Dividendos', description: 'Estimación anual TTM sobre tus acciones y CEDEARs pagadores.', side: 'left' },

    { id: 'tour-hero-capital', title: 'Capital Libre del Período', description: 'Excedente neto entre ingresos y egresos con opción de barrerlo a tu liquidez del portafolio.', side: 'bottom' },
    { id: 'tour-sankey', title: 'Flujo Mensual y Prioridades', description: 'Ingresos, egresos y peso de gastos Vitales, Estratégicos, Flexibles y Eliminables.', side: 'top' },
    { id: 'tour-calendar', title: 'Calendario Diario', description: 'Hacé clic en cualquier día para revisar sus ingresos y gastos.', side: 'top' },
    { id: 'tour-bitacora', title: 'Registro de Movimientos', description: 'Cargá gastos o ingresos y editalos o filtralos desde un solo listado.', side: 'top' },
    { id: 'tour-wallets', title: 'Billeteras Operativas', description: 'Cuentas en ARS o USD cuyo saldo neto se calcula en tiempo real.', side: 'top' },
    { id: 'tour-static-products', title: 'Actividad Comercial', description: 'Cargá productos propios para imputar ventas en 1 clic a tu flujo.', side: 'top' },

    // 7. Cierre
    { id: 'tour-restart-button', title: 'Recorrido Completo', description: 'Cuando quieras volver a repasar la interfaz, podés reiniciar este tutorial desde acá.', side: 'top' },
];

// Utility: Check if an element is actually visible to the user
const isElementVisible = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    const style = window.getComputedStyle(el)
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.opacity !== '0'
}

export function OnboardingTour({ hasSeenOnboarding, hasPortfolios, hasTransactions }: OnboardingTourProps) {
    const pathname = usePathname()
    const router = useRouter()
    
    const pathnameRef = useRef(pathname)
    useEffect(() => { pathnameRef.current = pathname }, [pathname])

    // ── Engine State ─────────────────────────────────────────────────────────
    const engine = useRef({
        isActive: false,
        driverInstance: null as Driver | null,
        isRefreshing: false,
        currentId: null as string | null,
        lastDomHash: '',
        observer: null as MutationObserver | null
    }).current

    // ── Core Engine Methods ──────────────────────────────────────────────────
    const stopTour = () => {
        engine.isActive = false
        engine.isRefreshing = true
        if (engine.driverInstance) {
            try { engine.driverInstance.destroy() } catch {}
            engine.driverInstance = null
        }
        engine.isRefreshing = false
        engine.currentId = null
        if (engine.observer) {
            engine.observer.disconnect()
            engine.observer = null
        }
        localStorage.setItem('pragma_tour_seen', 'true')
        completeOnboarding()
    }

    const refreshTour = (forceTargetId?: string) => {
        if (!engine.isActive) return

        // 1. Find all active and visible tour elements in the DOM
        const domElements = Array.from(document.querySelectorAll('[id^="tour-"]')) as HTMLElement[]
        const activeIds = domElements.filter(isElementVisible).map(el => el.id)
        
        // 2. Build driver steps respecting the OMNI_REGISTRY logical order
        const availableSteps = OMNI_REGISTRY
            .filter(reg => activeIds.includes(reg.id))
            .map(reg => {
                const popover: any = {
                    title: reg.title,
                    description: reg.description,
                    side: (reg.side ?? 'bottom'),
                    align: (reg.align ?? 'start'),
                }
                
                // Allow specific steps to hide the Next/Prev buttons if they require interaction
                if ((reg as any).showButtons) {
                    popover.showButtons = (reg as any).showButtons
                }

                return {
                    element: `#${reg.id}`,
                    popover
                }
            })

        if (availableSteps.length === 0) return

        // 3. Determine which step to highlight
        let targetIndex = -1

        // A. Priority 1: A specifically requested target (e.g. from a click)
        if (forceTargetId) {
            targetIndex = availableSteps.findIndex(s => s.element === `#${forceTargetId}`)
        } 
        
        // B. Priority 2: Maintain current position or flow logically forward
        if (targetIndex === -1 && engine.currentId) {
            const omniIndex = OMNI_REGISTRY.findIndex(r => r.id === engine.currentId)
            if (omniIndex !== -1) {
                // Find the first available step starting from the current element's logical position.
                // This naturally flows forward if the current element disappeared (e.g. modal closed, input replaced).
                for (let i = omniIndex; i < OMNI_REGISTRY.length; i++) {
                    const foundIdx = availableSteps.findIndex(s => s.element === `#${OMNI_REGISTRY[i].id}`)
                    if (foundIdx !== -1) {
                        targetIndex = foundIdx
                        break
                    }
                }
            }
        }
        
        // C. Fallback: Start at the beginning
        if (targetIndex === -1) targetIndex = 0

        // 4. Re-instantiate driver transparently
        engine.isRefreshing = true
        if (engine.driverInstance) {
            try { engine.driverInstance.destroy() } catch {}
        }

        const d = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            overlayOpacity: 0.55,
            stagePadding: 6,
            stageRadius: 10,
            doneBtnText: 'Cerrar Tour',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Atras',
            popoverClass: 'driverjs-theme',
            steps: availableSteps,
            onHighlightStarted: (el) => {
                const id = (el as HTMLElement)?.id
                if (id) engine.currentId = id
            },
            onDestroyed: () => {
                // If destroyed by the user clicking 'X' (not our refresh logic), stop entirely
                if (!engine.isRefreshing) {
                    stopTour()
                }
            }
        })

        engine.driverInstance = d
        engine.isRefreshing = false
        d.drive(targetIndex)
    }

    const startTour = () => {
        if (!pathnameRef.current?.startsWith('/dashboard') && !pathnameRef.current?.startsWith('/dashmock')) return
        if (engine.isActive) return

        engine.isActive = true
        engine.currentId = null
        
        // Decide optimal start point based on user state
        if (!hasPortfolios) engine.currentId = 'tour-create-portfolio-btn'
        else if (!hasTransactions) engine.currentId = 'tour-net-worth'
        else engine.currentId = 'tour-net-worth'

        refreshTour(engine.currentId)

        // ── MutationObserver: The heartbeat of the adaptive engine ──────────
        // Watches for DOM changes (modals opening, elements appearing/disappearing)
        // and updates the tour dynamically.
        engine.observer = new MutationObserver(() => {
            if (!engine.isActive) return
            
            const domElements = Array.from(document.querySelectorAll('[id^="tour-"]')) as HTMLElement[]
            const currentHash = domElements.filter(isElementVisible).map(el => el.id).sort().join(',')
            
            if (currentHash !== engine.lastDomHash) {
                const oldElements = engine.lastDomHash.split(',').filter(Boolean)
                const newElements = currentHash.split(',').filter(Boolean)
                engine.lastDomHash = currentHash

                // Find elements that just appeared
                const appeared = newElements.filter(id => !oldElements.includes(id))
                
                // If specific high-priority modal elements appear, auto-focus them
                let jumpTo = undefined
                const priorityTriggers = [
                    'tour-quick-add-btn',
                    'tour-asset-search', 
                    'tour-transaction-type', 
                    'tour-quantity-price', 
                    'tour-add-transaction-submit'
                ]
                for (const trigger of priorityTriggers) {
                    if (appeared.includes(trigger)) {
                        jumpTo = trigger
                        break
                    }
                }

                refreshTour(jumpTo)
            }
        })
        
        engine.observer.observe(document.body, { 
            childList: true, 
            subtree: true, 
            attributes: true, 
            attributeFilter: ['style', 'class'] 
        })
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Global Event Interceptors
    // ─────────────────────────────────────────────────────────────────────────
    useEffect(() => {
        // 1. Omnipresent Click Tracker
        const onClick = (e: MouseEvent) => {
            if (!engine.isActive) return
            const target = e.target as HTMLElement
            const tourEl = target.closest('[id^="tour-"]')
            
            if (tourEl && OMNI_REGISTRY.some(r => r.id === tourEl.id)) {
                // Prevent focus stealing: if the user clicks inside the ALREADY HIGHLIGHTED element, do nothing.
                if (engine.currentId === tourEl.id) return
                
                // User clicked a different tour element! Adapt instantly.
                setTimeout(() => refreshTour(tourEl.id), 50)
            }
        }
        
        // 2. Form Input Tracker (auto-advance when typing)
        const onInput = (e: Event) => {
            if (!engine.isActive) return
            const target = e.target as HTMLElement
            if (target.closest('#tour-quantity-price')) {
                setTimeout(() => refreshTour('tour-add-transaction-submit'), 400)
            }
        }

        // Attach globally in capture phase to ensure we see them first
        window.addEventListener('click', onClick, true)
        window.addEventListener('input', onInput, true)

        // 3. Restart Listener
        const handleRestart = () => {
            const currentPath = pathnameRef.current
            if (currentPath !== '/dashboard' && currentPath !== '/dashmock') {
                localStorage.setItem('pragma_force_tour_restart', 'true')
                router.push(currentPath?.startsWith('/dashmock') ? '/dashmock' : '/dashboard')
                return
            }
            stopTour()
            localStorage.setItem('pragma_tour_seen', 'false') // Clear seen status immediately
            setTimeout(() => startTour(), 300)
        }

        window.addEventListener('restart-tour', handleRestart)

        // 4. Auto-start logic
        const forceRestart = localStorage.getItem('pragma_force_tour_restart') === 'true'
        const localSeen = localStorage.getItem('pragma_tour_seen') === 'true'

        if (forceRestart) {
            localStorage.removeItem('pragma_force_tour_restart')
            setTimeout(() => startTour(), 800)
        } else if (!hasSeenOnboarding && !localSeen) {
            setTimeout(() => startTour(), 1000)
        }

        return () => {
            window.removeEventListener('click', onClick, true)
            window.removeEventListener('input', onInput, true)
            window.removeEventListener('restart-tour', handleRestart)
            stopTour()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasSeenOnboarding, hasPortfolios, hasTransactions])

    return null
}
