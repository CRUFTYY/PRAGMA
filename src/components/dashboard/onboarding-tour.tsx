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
    // 1. Welcome / Creation
    { id: 'tour-welcome', title: 'Bienvenido', description: 'Este es tu espacio de inversion patrimonial.' },
    { id: 'tour-create-portfolio-btn', title: 'Crea tu Portafolio', description: 'El primer paso es crear un contenedor para tus inversiones. Haz clic aqui.', side: 'top', align: 'center' },
    
    // 2. Core Dashboard
    { id: 'tour-net-worth', title: 'Patrimonio Actualizado', description: 'Tu valor total, actualizado con los precios de mercado. Clickea el badge de moneda para alternar USD/ARS.', side: 'bottom', align: 'start' },
    { id: 'tour-add-transaction', title: 'Nueva Operacion', description: 'Haz clic aqui para cargar compras, ventas o dividendos.', side: 'bottom' },
    
    // 3. Modal Flow (Dynamic)
    { id: 'tour-quick-add-btn', title: 'Carga Rapida', description: 'Selecciona Carga Rapida para ingresar activo, cantidad y precio facilmente.', side: 'top' },
    { id: 'tour-advanced-add-btn', title: 'Vista Completa Avanzada', description: 'Formulario completo para registrar tesis y adjuntar documentos.', side: 'top' },
    { id: 'tour-asset-search', title: 'Busqueda de Activo', description: 'Escribe el ticker (ej: AAPL, BTC) y seleccionalo de la lista.', side: 'bottom', align: 'start' },
    { id: 'tour-transaction-type', title: 'Tipo de Operacion', description: 'Elige si es una Compra o una Venta.', side: 'top' },
    { id: 'tour-quantity-price', title: 'Cantidad y Precio', description: 'Ingresa las unidades. Si dejas el precio vacio, usaremos el valor actual de mercado.', side: 'top' },
    { id: 'tour-add-transaction-submit', title: 'Confirmar', description: 'Haz clic en el boton para guardar y ejecutar la operacion.', side: 'top' },

    { id: 'tour-full-form-portfolio', title: 'Portafolio Destino', description: 'Selecciona en que portafolio se registrara la operacion.', side: 'top' },
    { id: 'tour-full-form-asset', title: 'Buscador Inteligente', description: 'Encuentra el activo usando nuestra busqueda avanzada.', side: 'bottom', align: 'start' },
    { id: 'tour-full-form-submit', title: 'Ejecutar Transaccion', description: 'Revisa el costo total y guarda tu tesis de inversion.', side: 'top' },

    // 5. Widgets & Analysis
    { id: 'tour-allocation-chart', title: 'Distribucion de Capital', description: 'Observa como esta diversificado tu dinero.', side: 'right' },
    { id: 'tour-coherence-radar', title: 'Radar de Coherencia', description: 'Tu portafolio evaluado en 5 dimensiones clave.', side: 'left' },
    { id: 'tour-asset-breakdown', title: 'Desglose de Activos', description: 'El detalle de cada posicion con su P&L y ROI.', side: 'top' },
    { id: 'tour-analysis-section', title: 'Suite de Analisis', description: 'Rendimiento, Proyeccion de Riqueza, Stress Test y Alertas.', side: 'top' },
    { id: 'tour-tab-benchmark', title: 'Rendimiento (Benchmark)', description: 'Compara tu portafolio contra la inflacion y el mercado.', side: 'top' },
    { id: 'tour-tab-projection', title: 'Proyeccion de Riqueza', description: 'Simula el crecimiento de tu capital a futuro basandote en tu tasa actual.', side: 'top' },
    { id: 'tour-tab-stress', title: 'Stress Test', description: 'Evalua como reaccionaria tu portafolio ante caidas del mercado.', side: 'top' },
    { id: 'tour-tab-leaks', title: 'Leak Finder', description: 'Descubre comisiones y gastos ocultos que drenan tu rentabilidad.', side: 'top' },
    { id: 'tour-tab-alerts', title: 'Alertas', description: 'Configura notificaciones de precio para no perder oportunidades.', side: 'top' },
    { id: 'tour-tab-portfolios', title: 'Portafolios', description: 'Administra tus diferentes cuentas y estrategias por separado.', side: 'top' },
    { id: 'tour-tab-allocator', title: 'Proyector Liquidez', description: 'Planifica tus flujos de caja y liquidez disponible.', side: 'top' },

    { id: 'tour-simulator-trigger', title: 'Simulador What If', description: 'Proyecta escenarios y mira como impactarian en tu capital.', side: 'left' },
    { id: 'tour-sim-panel', title: 'Panel de Simulacion', description: 'Ajusta cotizaciones de mercado y activos especificos para ver el impacto en tu balance total al instante.', side: 'left' },
    
    // Deep Argentina Page
    { id: 'tour-nav-markets', title: 'Deep Argentina', description: 'Analisis del mercado local, dolar y bonos.', side: 'right' },
    { id: 'tour-deep-gap', title: 'Brecha Cambiaria', description: 'Historial del Gap MEP/CCL vs Oficial.', side: 'top' },
    { id: 'tour-deep-inflation', title: 'Inflacion vs Dolar', description: 'Compara si le estas ganando a la devaluacion real.', side: 'top' },
    { id: 'tour-deep-arbitrage', title: 'Calculadora de Arbitraje', description: 'Encuentra oportunidades de rulo entre CEDEARs y moneda local.', side: 'left' },
    { id: 'tour-deep-dividends', title: 'Proyector de Dividendos', description: 'Calendario de cobros estimados para tu renta pasiva.', side: 'left' },

    { id: 'tour-news-feed', title: 'Noticias', description: 'Mantente al dia con las ultimas novedades.', side: 'top' },

    // 5. Diagnostic Mode
    { id: 'tour-hero-capital', title: 'Capital Activo', description: 'Resumen global de tu salud financiera.', side: 'bottom' },
    { id: 'tour-calendar', title: 'Calendario de Eventos', description: 'Vencimientos y cobros proximos.', side: 'bottom' },
    { id: 'tour-static-products', title: 'Renta Fija', description: 'Tus productos de tasa estatica.', side: 'top' },
    { id: 'tour-wallets', title: 'Billeteras', description: 'Liquidez inmediata disponible.', side: 'top' },
    { id: 'tour-manual-box', title: 'Caja Manual', description: 'Ajustes y cargas fuera de mercado.', side: 'top' },
    { id: 'tour-dynamic-lab', title: 'Laboratorio Dinamico', description: 'Experimentacion de portafolio.', side: 'top' },
    { id: 'tour-sankey', title: 'Flujo de Dinero', description: 'Visualizacion de entradas y salidas de capital.', side: 'top' },
    { id: 'tour-bitacora', title: 'Bitacora de Decisiones', description: 'Registro historico de tus movimientos.', side: 'top' },

    // 6. Wrap up
    { id: 'tour-restart-button', title: 'Tour Completo', description: 'Ya conoces el sistema. Reinicia este tour cuando lo necesites.', side: 'top' }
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
