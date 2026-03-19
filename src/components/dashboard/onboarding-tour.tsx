'use client'

import { useEffect } from 'react'
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { completeOnboarding } from '@/app/actions'
import './tour-styles.css' // Import custom dark theme

interface OnboardingTourProps {
    hasSeenOnboarding?: boolean
}

export function OnboardingTour({ hasSeenOnboarding }: OnboardingTourProps) {
    useEffect(() => {
        const tourDriver = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            doneBtnText: '¡Listo!',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            progressText: 'Paso {{current}} de {{total}}',
            popoverClass: 'driverjs-theme', // Use custom class
            steps: [
                {
                    element: '#tour-welcome',
                    popover: {
                        title: 'Bienvenido a PRAGMA.investments',
                        description: 'Tu centro de comando financiero. Vamos a ver las herramientas clave.',
                        side: 'bottom',
                        align: 'center'
                    }
                },
                {
                    element: '#tour-net-worth',
                    popover: {
                        title: 'Patrimonio Neto',
                        description: 'Tu capital total en tiempo real. Alterná entre USD y ARS con un clic.',
                        side: 'bottom'
                    }
                },
                {
                    element: '#tour-add-transaction',
                    popover: {
                        title: 'Operar',
                        description: 'Registrá compras, ventas o dividendos rápidamente.',
                        side: 'right'
                    }
                },
                {
                    element: '#tour-allocation-chart',
                    popover: {
                        title: 'Distribución',
                        description: 'Visualizá la composición de tu portafolio por tipo de activo.',
                        side: 'right'
                    }
                },
                {
                    element: '#tour-coherence-radar',
                    popover: {
                        title: 'Radar de Coherencia',
                        description: 'Evaluá la salud de tu inversión en 5 dimensiones clave.',
                        side: 'left'
                    }
                },
                {
                    element: '#tour-asset-breakdown',
                    popover: {
                        title: 'Desglose de Activos',
                        description: 'Lista detallada de todas tus posiciones con métricas en tiempo real.',
                        side: 'top'
                    }
                },
                {
                    element: '#tour-analysis-section',
                    popover: {
                        title: 'Centro de Análisis',
                        description: 'Potente suite de herramientas: Rendimiento, Proyecciones de Riqueza, Stress Test (Crisis), Alertas de Precio y Gestión de Portafolios.',
                        side: 'top'
                    }
                },
                {
                    element: '#tour-simulator-trigger',
                    popover: {
                        title: 'Simulador "What If"',
                        description: 'Proyectá escenarios hipotéticos: ¿Qué pasa con tu capital si el dólar sube 50% o la inflación se dispara?',
                        side: 'left'
                    }
                },
                {
                    element: '#tour-nav-markets',
                    popover: {
                        title: 'Mercados',
                        description: 'Investigá tendencias y cotizaciones del mercado global y local.',
                        side: 'right'
                    }
                },
                {
                    element: '#tour-restart-button',
                    popover: {
                        title: '¿Querés repasar?',
                        description: 'Si necesitás volver a ver esto, siempre podés reiniciar el tutorial desde acá.',
                        side: 'top'
                    }
                }
            ],
            onDestroyed: () => {
                localStorage.setItem('pragma_tour_seen', 'true')
                completeOnboarding()
            }
        })

        // Check if user has seen the tour (DB flag is primary, localStorage is fallback/secondary)
        const localSeen = localStorage.getItem('pragma_tour_seen')

        if (!hasSeenOnboarding && !localSeen) {
            // Small delay to ensure rendering
            setTimeout(() => {
                tourDriver.drive()
            }, 1000)
        }

        // Listen for manual restart
        const handleRestart = () => {
            tourDriver.drive()
        }

        window.addEventListener('restart-tour', handleRestart)

        return () => {
            window.removeEventListener('restart-tour', handleRestart)
            tourDriver.destroy()
        }
    }, [])

    return null // This component doesn't render anything visible itself
}
