'use client'

import { useEffect } from 'react'
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { completeOnboarding } from '@/app/actions'
import './tour-styles.css'

interface NewUserOnboardingProps {
    hasPortfolios: boolean
    hasTransactions: boolean
    hasSeenOnboarding?: boolean
}

export function NewUserOnboarding({ hasPortfolios, hasTransactions, hasSeenOnboarding }: NewUserOnboardingProps) {
    useEffect(() => {
        const tourDriver = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            doneBtnText: '¡Listo!',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            progressText: 'Paso {{current}} de {{total}}',
            popoverClass: 'driverjs-theme',
            steps: []
        })

        const localSeen = localStorage.getItem('pragma_tour_seen')
        let shouldStartTour = !hasSeenOnboarding && !localSeen

        // ── FLUJO 1: Usuario sin portfolios ──────────────────────────────────
        if (shouldStartTour && !hasPortfolios) {
            tourDriver.setConfig({
                steps: [
                    {
                        element: 'body',
                        popover: {
                            title: '¡Hola! 👋 Bienvenido a PRAGMA.investments',
                            description: 'Vamos a configurar tu primer portafolio en 2 minutos. Un portafolio agrupa tus inversiones (ej: Broker USA, Cold Wallet, etc).',
                            side: 'center',
                            align: 'center'
                        }
                    },
                    {
                        element: '#tour-create-portfolio-btn',
                        popover: {
                            title: 'Crear tu primer Portafolio',
                            description: 'Haz clic aquí para crear un portafolio. Dale un nombre significativo (ej: "Fondo de Ahorro", "Trading")',
                            side: 'left',
                            align: 'center'
                        }
                    }
                ],
                onDestroyed: () => {
                    localStorage.setItem('pragma_tour_seen', 'true')
                    completeOnboarding()
                }
            })

            setTimeout(() => {
                tourDriver.drive()
            }, 500)
        }
        // ── FLUJO 2: Usuario con portfolio pero sin transacciones ────────────
        else if (shouldStartTour && hasPortfolios && !hasTransactions) {
            tourDriver.setConfig({
                steps: [
                    {
                        element: '#tour-net-worth',
                        popover: {
                            title: '¡Portafolio creado! 🎉',
                            description: 'Aquí ves tu Patrimonio Neto. Ahora vamos a cargar tu primer activo.',
                            side: 'bottom'
                        }
                    },
                    {
                        element: '#tour-add-transaction',
                        popover: {
                            title: 'Agregar tu primer Activo',
                            description: 'Haz clic en "Operación" para cargar un activo. Pueden ser acciones, criptos, bonos o lo que tengas.',
                            side: 'right'
                        }
                    },
                    {
                        element: '#tour-asset-search',
                        popover: {
                            title: 'Busca tu Activo',
                            description: 'Escribe el símbolo del activo (ej: AAPL, BTC, MELI). PRAGMA buscará automáticamente en todos los mercados.',
                            side: 'right'
                        }
                    },
                    {
                        element: '#tour-transaction-type',
                        popover: {
                            title: 'Tipo de Operación',
                            description: 'Selecciona BUY si compraste, SELL si vendiste. Por ahora es compra.',
                            side: 'left'
                        }
                    },
                    {
                        element: '#tour-quantity-price',
                        popover: {
                            title: 'Cantidad y Precio',
                            description: 'Ingresa cuántas unidades tienes y a qué precio compraste. PRAGMA calculará todo automáticamente.',
                            side: 'left'
                        }
                    },
                    {
                        element: '#tour-add-transaction-submit',
                        popover: {
                            title: 'Confirmar Carga',
                            description: 'Listo! Haz clic para guardar tu primer activo. Tu portafolio se actualizará en tiempo real.',
                            side: 'left'
                        }
                    },
                    {
                        element: '#tour-asset-breakdown',
                        popover: {
                            title: 'Tu Portfolio Actualizado',
                            description: 'Aquí verás todos tus activos con: Cantidad, Precio de Costo, Valor Actual, Ganancia/Pérdida.',
                            side: 'top'
                        }
                    },
                    {
                        element: '#tour-allocation-chart',
                        popover: {
                            title: 'Distribución de tu Capital',
                            description: 'Este gráfico muestra cómo está distribuido tu dinero entre diferentes tipos de activos.',
                            side: 'right'
                        }
                    },
                    {
                        element: '#tour-restart-button',
                        popover: {
                            title: '¡Lo lograste! 🚀',
                            description: 'Ahora puedes explorar todas las herramientas. Si quieres repasar algo, reinicia este tour desde aquí.',
                            side: 'top'
                        }
                    }
                ],
                onDestroyed: () => {
                    localStorage.setItem('pragma_tour_seen', 'true')
                    completeOnboarding()
                }
            })

            setTimeout(() => {
                tourDriver.drive()
            }, 1000)
        }
        // ── FLUJO 3: Usuario con datos — tour normal ────────────────────────
        else if (shouldStartTour && hasPortfolios && hasTransactions) {
            // Trigger normal tour (importar el tour estándar)
            window.dispatchEvent(new Event('start-standard-tour'))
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
    }, [hasPortfolios, hasTransactions, hasSeenOnboarding])

    return null
}
