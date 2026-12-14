"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { CheckoutLegalNote } from '@/components/legal/checkout-legal-note'
import { TimelineContent } from "@/components/ui/timeline-animation"
import { cn } from "@/lib/utils"
import NumberFlow from "@number-flow/react"
import { m, AnimatePresence } from "framer-motion"
import { stagger, transitions } from "@/lib/motion"
import { useRef, useState, useEffect } from "react"
import { Check, Loader2, ChevronDown, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { usePricing } from "@/hooks/use-pricing"


const PricingSwitch = ({ onSwitch, discountPct }: { onSwitch: (value: string) => void; discountPct: number }) => {
  const [selected, setSelected] = useState("0")

  const handleSwitch = (value: string) => {
    setSelected(value)
    onSwitch(value)
  }

  return (
    <div className="flex justify-center">
      <div className="relative z-10 mx-auto flex w-fit rounded-full bg-[#0d100f] border border-[var(--pv2-line-strong)] p-1">
        <button
          onClick={() => handleSwitch("0")}
          aria-pressed={selected === "0"}
          className={cn(
            "relative z-10 w-fit h-11 sm:h-9 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-sm font-medium transition-colors cursor-pointer",
            selected === "0" ? "text-[#080a09]" : "text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]"
          )}
        >
          {selected === "0" && (
            <m.span
              layoutId="pricing-switch"
              className="absolute inset-0 rounded-full bg-[#f8faf8]"
              transition={transitions.spring}
            />
          )}
          <span className="relative">Mensual</span>
        </button>

        <button
          onClick={() => handleSwitch("1")}
          aria-pressed={selected === "1"}
          className={cn(
            "relative z-10 w-fit h-11 sm:h-9 flex-shrink-0 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-sm font-medium transition-colors cursor-pointer",
            selected === "1" ? "text-[#080a09]" : "text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]"
          )}
        >
          {selected === "1" && (
            <m.span
              layoutId="pricing-switch"
              className="absolute inset-0 rounded-full bg-[#f8faf8]"
              transition={transitions.spring}
            />
          )}
          <span className="relative flex items-center gap-2">
            Trimestral
            <span className={cn(
              "text-[10px] pv2-mono px-2 py-0.5 rounded-full font-semibold tracking-wide",
              selected === "1"
                ? "bg-[#0e1712] text-[#34d399]"
                : "bg-[#0e1712] text-[#34d399] border border-[rgba(22,193,114,0.3)]"
            )}>
              −{discountPct}%
            </span>
          </span>
        </button>
      </div>
    </div>
  )
}

const revealVariants = {
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: { ...transitions.base, delay: stagger(i) },
  }),
  hidden: {
    y: -12,
    opacity: 0,
  },
}

const FAQ_ITEMS = [
  {
    q: "¿Cuándo me cobran?",
    a: "El primer cobro ocurre al activar tu suscripción. A partir de ahí, Mercado Pago debita automáticamente cada mes o cada 3 meses según el período que hayas elegido.",
  },
  {
    q: "¿En qué moneda se cobra?",
    a: "El precio está fijado en USD, pero el cobro se procesa en pesos argentinos (ARS) usando el tipo de cambio cripto del momento. No necesitás dólares ni tarjeta internacional.",
  },
  {
    q: "¿Cómo cancelo?",
    a: "Desde el dashboard, en Configuración → Suscripción → Cancelar Renovación Automática. Cancelás la facturación futura sin penalidad y mantenés el acceso PRO hasta que venza el período ya pagado.",
  },
  {
    q: "¿Mis datos financieros están seguros?",
    a: "Sí. PRAGMA no se conecta a tus cuentas bancarias ni brokers. Vos ingresás las transacciones manualmente o importás desde CSV. Nunca accedemos a tus credenciales.",
  },
  {
    q: "¿Existe prueba gratuita del plan PRO?",
    a: "El plan Gratis ya incluye acceso completo a CEDEARs, bonos y acciones con delay de 60s. ",
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-[var(--pv2-line)] last:border-0">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 py-4 min-h-11 text-left group cursor-pointer"
      >
        <span className="text-sm font-medium text-[var(--pv2-ink)] group-hover:text-[var(--pv2-ink-strong)] transition-colors">{q}</span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-[var(--pv2-faint)] flex-shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-sm text-[var(--pv2-muted)] leading-relaxed pb-4">{a}</p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export interface PricingSectionProps {
  isLoggedIn?: boolean
  isPro?: boolean
  priceMonthlyUsd?: number
  priceQuarterlyUsd?: number
  quarterlyDiscountPct?: number
  criptoRate?: number | null
  /** Usar "h1" cuando la sección es el contenido principal de la página (/pricing). */
  headingLevel?: "h1" | "h2"
}

export default function PricingSection({
  isLoggedIn = false,
  isPro = false,
  priceMonthlyUsd: propPriceMonthlyUsd,
  priceQuarterlyUsd: propPriceQuarterlyUsd,
  quarterlyDiscountPct: propQuarterlyDiscountPct,
  criptoRate = null,
  headingLevel: Heading = "h2",
}: PricingSectionProps) {
  const { pricing } = usePricing()
  const [isQuarterly, setIsQuarterly] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [invitationCode, setInvitationCode] = useState('')
  const [validatingCode, setValidatingCode] = useState(false)
  const [codeValidation, setCodeValidation] = useState<{
    valid: boolean
    discountPct: number
    validityMonths: number
    description?: string
    error?: string
  } | null>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  // Leer código de invitación desde la base de datos
  useEffect(() => {
    if (!isLoggedIn) return

    const fetchReferral = async () => {
      try {
        const res = await fetch('/api/user/referral')
        if (res.ok) {
          const { code } = await res.json()
          if (code) {
            setInvitationCode(code.toUpperCase())
            validateCode(code.toUpperCase())
          }
        }
      } catch (e) {
        console.error('Error fetching referral:', e)
      }
    }
    
    fetchReferral()
  }, [isLoggedIn])

  // Usar props si se proporcionan, de lo contrario usar el hook
  const priceMonthlyUsd = propPriceMonthlyUsd ?? pricing.priceMonthlyUsd
  const priceQuarterlyUsd = propPriceQuarterlyUsd ?? pricing.priceQuarterlyUsd
  const quarterlyDiscountPct = propQuarterlyDiscountPct ?? pricing.quarterlyDiscountPct

  const plans = [
    {
      name: "Gratis",
      tagline: "Para empezar a gobernarte.",
      price: 0,
      quarterlyPrice: 0,
      buttonText: "Comenzar gratis",
      buttonVariant: "outline" as const,
      href: "/auth",
      includes: [
        "Incluye:",
        "3 portafolios de activos",
        "Cotizaciones con delay 60s",
        "CEDEARs, acciones, bonos y cripto",
        "Exportación CSV básica",
      ],
    },
    {
      name: "PRO",
      tagline: "Para el inversor serio.",
      price: priceMonthlyUsd,
      quarterlyPrice: priceQuarterlyUsd,
      buttonText: "Activar PRO",
      buttonVariant: "default" as const,
      popular: true,
      href: "/auth?plan=pro",
      includes: [
        "Todo de Gratis, más:",
        "Portafolios ilimitados",
        "Cotizaciones en tiempo real (3s)",
        "Alertas de precio ilimitadas",
        "Telemetría institucional",
        "Simulaciones de escenario sin límite",
        "Dashboard extendido con métricas",
        "Soporte prioritario vía email",
      ],
    },
    {
      name: "Enterprise",
      tagline: "Para gestoras y family offices.",
      price: null,
      quarterlyPrice: null,
      buttonText: "Contactar",
      buttonVariant: "outline" as const,
      href: "/contact",
      includes: [
        "Todo de PRO, más:",
        "Gestión multi-cliente",
        "Reportes institucionales en PDF",
        "API de datos personalizada",
        "SLA garantizado",
        "Onboarding dedicado",
        "Integración con brokers AR",
      ],
    },
  ]

  const togglePricingPeriod = (value: string) =>
    setIsQuarterly(Number.parseInt(value) === 1)

  const validateCode = async (code: string) => {
    if (!code.trim()) {
      setCodeValidation(null)
      return
    }
    setValidatingCode(true)
    try {
      const res = await fetch(`/api/invitations/validate?code=${encodeURIComponent(code)}`)
      const result = await res.json()
      setCodeValidation(result)
    } catch (error) {
      setCodeValidation({
        valid: false,
        discountPct: 0,
        validityMonths: 0,
        error: 'Error validando código'
      })
    } finally {
      setValidatingCode(false)
    }
  }

  const handleProClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isLoggedIn) {
      window.location.href = '/auth'
      return
    }
    setCheckoutLoading(true)
    setCheckoutError('')
    try {
      const period = isQuarterly ? 'quarterly' : 'monthly'
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          period,
          invitationCode: codeValidation?.valid ? invitationCode : null
        }),
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || `Error ${res.status}`)
      }
      const { init_point } = await res.json()
      if (init_point) {
        window.location.href = init_point
      } else {
        throw new Error('No se recibió el link de pago')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      setCheckoutError(`No se pudo iniciar el pago: ${msg}. Intentá desde Configuración en el dashboard.`)
    } finally {
      setCheckoutLoading(false)
    }
  }

  return (
    <section
      id="planes"
      className="relative min-h-auto mx-auto bg-[var(--pv2-bg)] text-[var(--pv2-ink)] overflow-x-hidden py-24 sm:py-28 px-4 sm:px-6 border-t border-[var(--pv2-line)]"
      ref={sectionRef}
    >
      {/* Header */}
      <article className="text-center mb-14 max-w-2xl mx-auto space-y-5 relative z-10">
        <Heading className="pv2-editorial text-4xl md:text-5xl text-[var(--pv2-ink-strong)] tracking-[-0.025em] leading-[1.08]">
          Gobernanza financiera para todos.
        </Heading>

        <p className="text-[var(--pv2-muted)] text-base leading-relaxed">
          Desde el inversor individual hasta la gestora institucional. Sin cuentas bancarias conectadas, sin comprometer tu privacidad.
        </p>

        <div className="pt-2">
          <PricingSwitch onSwitch={togglePricingPeriod} discountPct={quarterlyDiscountPct} />
        </div>

        {/* Invitación Code Section (Automático) */}
        <AnimatePresence>
          {validatingCode ? (
            <TimelineContent
              as="div"
              animationNum={1.5}
              customVariants={revealVariants}
              className="pt-6 max-w-md mx-auto w-full flex justify-center"
            >
              <Loader2 className="w-5 h-5 text-[var(--pv2-muted)] animate-spin" />
            </TimelineContent>
          ) : codeValidation?.valid ? (
            <TimelineContent
              as="div"
              animationNum={1.5}
              customVariants={revealVariants}
              className="pt-6 max-w-md mx-auto w-full"
            >
              <div className="p-3 rounded-lg flex items-start gap-2 text-sm bg-[#0e1712] border border-[rgba(22,193,114,0.3)]">
                <Check className="w-4 h-4 text-[#34d399] flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="font-semibold text-[#d1fae5]">
                    ¡Referido aplicado! {codeValidation.discountPct}% de descuento
                  </p>
                  <p className="text-[#a7f3d0]/80 text-xs">Se aplicará por {codeValidation.validityMonths} meses en tu suscripción</p>
                </div>
              </div>
            </TimelineContent>
          ) : null}
        </AnimatePresence>
      </article>

      {/* Cards */}
      <div className="grid md:grid-cols-3 max-w-5xl gap-5 mx-auto relative z-10 items-stretch">
        {plans.map((plan, index) => {
          const cardBody = (
            <Card
              className={cn(
                "relative text-[var(--pv2-ink-strong)] h-full flex flex-col",
                plan.popular
                  ? "pv2-panel-pro border-0 z-20"
                  : "pv2-panel z-10"
              )}
            >
              {plan.popular && (
                <div className="absolute top-5 right-5 z-30">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#16c172] text-[#051a0f] text-[10px] pv2-mono font-semibold uppercase tracking-[0.06em]">
                    Recomendado
                  </span>
                </div>
              )}

              <CardHeader className="text-left pb-4">
                <div className="mb-3">
                  <h2 className="text-lg font-semibold leading-none text-[var(--pv2-ink-strong)]">{plan.name}</h2>
                  <p className="text-xs text-[var(--pv2-muted)] mt-1">{plan.tagline}</p>
                </div>

                <div className="flex items-baseline gap-1 min-h-[48px]">
                  {plan.popular ? (
                    <>
                      <span className="text-[var(--pv2-muted)] text-xl font-medium mr-0.5 pv2-mono">USD</span>
                      <NumberFlow
                        value={isQuarterly ? priceQuarterlyUsd : priceMonthlyUsd}
                        className="text-3xl font-semibold text-[var(--pv2-ink-strong)] pv2-mono tabular-nums"
                      />
                      <span className="text-[var(--pv2-muted)] text-sm ml-0.5">
                        /{isQuarterly ? "trimestre" : "mes"}
                      </span>
                    </>
                  ) : plan.price === null ? (
                    <span className="text-3xl font-semibold text-[var(--pv2-ink-strong)]">A consultar</span>
                  ) : (
                    <span className="text-3xl font-semibold text-[var(--pv2-ink-strong)]">Gratis</span>
                  )}
                </div>

                {plan.popular && criptoRate && (
                  <p className="text-[11px] pv2-mono text-[var(--pv2-muted)] -mt-1 tabular-nums">
                    ≈ ARS {Math.round((isQuarterly ? priceQuarterlyUsd : priceMonthlyUsd) * criptoRate).toLocaleString('es-AR')}
                    {isQuarterly ? "/trimestre" : "/mes"} al dólar cripto
                  </p>
                )}

                {plan.popular && isQuarterly && (
                  <p className="text-[11px] pv2-mono text-[#34d399]">
                    Equivale a USD {(priceQuarterlyUsd / 3).toFixed(2)}/mes · Ahorrás {quarterlyDiscountPct}% vs mensual
                  </p>
                )}
              </CardHeader>

              <CardContent className="pt-0 flex flex-col flex-1">
                {/* Botón contextual según plan y estado de sesión */}
                {plan.popular ? (
                  isPro ? (
                    <div className="w-full mb-6 px-4 py-3 text-sm font-semibold rounded-full text-center border border-[rgba(22,193,114,0.35)] text-[#34d399] bg-[#0e1712] flex items-center justify-center gap-2 cursor-default">
                      <Check className="w-4 h-4" />
                      Ya sos PRO
                    </div>
                  ) : (
                    <button
                      onClick={handleProClick}
                      disabled={checkoutLoading}
                      className="pv2-btn-white w-full mb-6 px-4 py-3 text-sm font-semibold rounded-full text-center transition duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {checkoutLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isLoggedIn ? 'Activar PRO' : 'Comenzar con PRO'}
                    </button>
                  )
                ) : plan.name === 'Gratis' ? (
                  <Link
                    href={isLoggedIn ? '/dashboard' : '/auth'}
                    className="w-full mb-6 px-4 py-3 text-sm font-medium rounded-full text-center transition duration-200 block bg-white/[0.04] border border-[var(--pv2-line-strong)] text-[var(--pv2-ink-strong)] hover:bg-white/[0.08] active:scale-[0.98]"
                  >
                    {isLoggedIn ? 'Ir al Dashboard' : 'Comenzar gratis'}
                  </Link>
                ) : (
                  <Link
                    href={plan.href}
                    className="w-full mb-6 px-4 py-3 text-sm font-medium rounded-full text-center transition duration-200 block bg-white/[0.04] border border-[var(--pv2-line-strong)] text-[var(--pv2-ink-strong)] hover:bg-white/[0.08] active:scale-[0.98]"
                  >
                    {plan.buttonText}
                  </Link>
                )}

                {/* Trust badge MP */}
                {plan.popular && !isPro && (
                  <div className="flex items-center justify-center gap-1.5 mb-4 -mt-3">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-faint)]" />
                    <span className="text-[11px] text-[var(--pv2-muted)] font-medium">Pagos seguros con Mercado Pago</span>
                  </div>
                )}

                {plan.popular && !isPro && <CheckoutLegalNote className="mb-4 -mt-1" />}

                {/* Error de checkout */}
                {plan.popular && checkoutError && (
                  <p className="text-xs text-[#f87171] mb-4 -mt-3 leading-relaxed">{checkoutError}</p>
                )}

                <div className="space-y-2.5 pt-4 border-t border-[var(--pv2-line)] flex-1">
                  <p className={cn(
                    "font-semibold text-[11px] pv2-mono uppercase tracking-[0.1em] mb-3",
                    plan.popular ? "text-[#34d399]" : "text-[var(--pv2-faint)]"
                  )}>
                    {plan.includes[0]}
                  </p>
                  <ul className="space-y-2.5">
                    {plan.includes.slice(1).map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-center gap-2.5"
                      >
                        <span className={cn(
                          "w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0",
                          plan.popular
                            ? "bg-[#0e1712] text-[#34d399]"
                            : "bg-white/[0.05] text-[var(--pv2-faint)]"
                        )}>
                          <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        </span>
                        <span className="text-sm text-[var(--pv2-muted)] leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )

          return (
            <TimelineContent
              key={plan.name}
              as="div"
              animationNum={2 + index}
              customVariants={revealVariants}
            >
              <m.div
                whileHover={{ y: -4 }}
                transition={transitions.spring}
                className="h-full"
              >
                {plan.popular ? <div className="pv2-pro-frame h-full">{cardBody}</div> : cardBody}
              </m.div>
            </TimelineContent>
          )
        })}
      </div>

      {/* Fine print */}
      <p className="text-center text-xs text-[var(--pv2-muted)] mt-8 relative z-10 leading-relaxed">
        Precios en USD. El cobro se procesa en ARS al tipo de cambio del día vía Mercado Pago.
        <br />
        Podés cancelar la renovación automática en cualquier momento desde Configuración. Sin penalidades.
      </p>

      {/* Matriz comparativa Obsidian */}
      <div className="relative z-10 max-w-5xl mx-auto mt-16">
        <div className="pv2-dash-panel overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-2">
            <h2 className="pv2-editorial text-xl text-[var(--pv2-ink-strong)]">
              Comparativa de capacidades
            </h2>
            <span className="pv2-mono text-[11px] text-[var(--pv2-faint)]">
              Sin custodia · Cancelás cuando quieras
            </span>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Comparativa de capacidades"
            className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pv2-accent)]"
          >
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--pv2-line)] text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)]">
                  <th className="py-3 px-6 font-medium">Capacidad</th>
                  <th className="py-3 px-4 font-medium text-center">Gratis</th>
                  <th className="py-3 px-4 font-medium text-center text-[var(--pv2-positive)]">PRO</th>
                  <th className="py-3 px-6 font-medium text-center">Institucional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                {[
                  { feat: 'Portafolios y posiciones', free: 'Hasta 10 activos', pro: 'Ilimitados', inst: 'Multi-cliente' },
                  { feat: 'Actualización de cotizaciones', free: 'Cada 60 seg', pro: 'Configurable (3s – 60s)', inst: 'Dedicada + API' },
                  { feat: 'Bitácora de Tesis y Auditoría', free: 'Incluida', pro: 'Completa + filtros', inst: 'Completa + equipos' },
                  { feat: 'Deep Argentina (Brecha, UVA, CEDEARs)', free: 'Incluido', pro: 'Incluido + alertas', inst: 'Incluido' },
                  { feat: 'Simulador Macro y Backtest 1A', free: 'Básico', pro: 'Completo ilimitado', inst: 'Personalizado' },
                  { feat: 'Exportación CSV / JSON / Excel (.xlsx)', free: 'CSV y JSON', pro: 'CSV, JSON, PDF y Excel', inst: 'Reportes institucionales' },
                  { feat: 'Backup mensual automático por email', free: '—', pro: 'Incluido', inst: 'Incluido' },
                ].map((row) => (
                  <tr key={row.feat} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-6 text-[var(--pv2-ink-strong)] font-medium">{row.feat}</td>
                    <td className="py-3 px-4 text-center text-[var(--pv2-muted)]">{row.free}</td>
                    <td className="py-3 px-4 text-center pv2-mono text-xs text-[var(--pv2-positive)] font-semibold">{row.pro}</td>
                    <td className="py-3 px-6 text-center text-[var(--pv2-muted)]">{row.inst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="relative z-10 max-w-2xl mx-auto mt-20">
        <h2 className="pv2-editorial text-center text-2xl text-[var(--pv2-ink-strong)] mb-2">Preguntas frecuentes</h2>
        <p className="text-center text-sm text-[var(--pv2-muted)] mb-8">Todo lo que necesitás saber antes de suscribirte.</p>
        <div className="pv2-panel px-6 py-2">
          {FAQ_ITEMS.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </div>
    </section>
  )
}
