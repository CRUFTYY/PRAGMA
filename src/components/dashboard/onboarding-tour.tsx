'use client'

import { useEffect, useRef } from 'react'
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { completeOnboarding } from '@/app/actions'
import './tour-styles.css'
import { usePathname, useRouter } from 'next/navigation'

interface OnboardingTourProps {
    hasSeenOnboarding?: boolean
}

export function OnboardingTour({ hasSeenOnboarding }: OnboardingTourProps) {
    const pathname = usePathname()
    const router = useRouter()
    const driverRef = useRef<any>(null)

    useEffect(() => {
        const startTour = () => {
            // Solo ejecutar en el home del dashboard
            if (pathname !== '/dashboard' && pathname !== '/dashmock') return

            const isMobile = window.innerWidth < 768

            const steps: any[] = [
                {
                    element: '#tour-net-worth',
                    popover: { title: 'Bienvenido a PRAGMA.investments', description: 'Tu centro de comando financiero. Aquí ves tu Patrimonio Neto — tu capital total en tiempo real. Alterná entre USD y ARS con un clic.', side: 'bottom' }
                },
                {
                    element: '#tour-add-transaction',
                    popover: { title: 'Operar', description: 'Registrá compras, ventas o dividendos rápidamente.', side: 'bottom' }
                },
                {
                    element: '#tour-allocation-chart',
                    popover: { title: 'Distribución', description: 'Visualizá la composición de tu portafolio por tipo de activo.', side: 'right' }
                },
                {
                    element: '#tour-coherence-radar',
                    popover: { title: 'Radar de Coherencia', description: 'Evaluá la salud de tu inversión en 5 dimensiones clave.', side: 'left' }
                },
                {
                    element: '#tour-asset-breakdown',
                    popover: { title: 'Desglose de Activos', description: 'Lista detallada de todas tus posiciones con métricas en tiempo real.', side: 'top' }
                },
                {
                    element: '#tour-analysis-section',
                    popover: { title: 'Centro de Análisis', description: 'Potente suite de herramientas: Rendimiento, Proyecciones de Riqueza, Stress Test (Crisis), Alertas de Precio y Gestión de Portafolios.', side: 'top' }
                },
                {
                    element: '#tour-simulator-trigger',
                    popover: { title: 'Simulador "What If"', description: 'Proyectá escenarios hipotéticos: ¿Qué pasa con tu capital si el dólar sube 50% o la inflación se dispara?', side: 'left' }
                }
            ]

            // Agregar elementos del sidebar solo si estamos en desktop (en mobile están ocultos en un menú hamburguesa y rompen driver.js)
            if (!isMobile) {
                steps.push(
                    {
                        element: '#tour-nav-markets',
                        popover: { title: 'Deep Argentina', description: 'Análisis profundo de la economía y mercados argentinos. Tendencias, cotizaciones y contexto macroeconómico.', side: 'right' }
                    },
                    {
                        element: '#tour-restart-button',
                        popover: { title: '¿Querés repasar?', description: 'Si necesitás volver a ver esto, siempre podés reiniciar el tutorial desde acá.', side: 'top' }
                    }
                )
            }

            // Filtrar los pasos donde el elemento no exista en el DOM (evita crasheos de driver.js)
            const validSteps = steps.filter(step => document.querySelector(step.element))

            if (validSteps.length === 0) return

            const tourDriver = driver({
                showProgress: true,
                animate: true,
                allowClose: true,
                doneBtnText: '¡Listo!',
                nextBtnText: 'Siguiente',
                prevBtnText: 'Anterior',
                progressText: 'Paso {{current}} de {{total}}',
                popoverClass: 'driverjs-theme',
                steps: validSteps,
                onDestroyed: () => {
                    localStorage.setItem('pragma_tour_seen', 'true')
                    completeOnboarding()
                }
            })

            tourDriver.drive()
            driverRef.current = tourDriver
        }

        const forceRestart = localStorage.getItem('pragma_force_tour_restart') === 'true'
        const localSeen = localStorage.getItem('pragma_tour_seen') === 'true'

        if (forceRestart) {
            localStorage.removeItem('pragma_force_tour_restart')
            setTimeout(startTour, 1000)
        } else if (!hasSeenOnboarding && !localSeen) {
            setTimeout(startTour, 1000)
        }

        const handleRestart = () => {
            if (pathname !== '/dashboard' && pathname !== '/dashmock') {
                // Si el usuario reinicia el tour desde otra página (ej. /dashboard/analytics), lo mandamos al inicio primero
                localStorage.setItem('pragma_force_tour_restart', 'true')
                router.push(pathname?.startsWith('/dashmock') ? '/dashmock' : '/dashboard')
                return
            }
            startTour()
        }

        window.addEventListener('restart-tour', handleRestart)

        return () => {
            window.removeEventListener('restart-tour', handleRestart)
            if (driverRef.current) {
                driverRef.current.destroy()
            }
        }
    }, [hasSeenOnboarding, pathname, router])

    return null
}
