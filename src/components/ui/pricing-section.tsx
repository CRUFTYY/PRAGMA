"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Sparkles } from "@/components/ui/sparkles"
import { TimelineContent } from "@/components/ui/timeline-animation"
import { VerticalCutReveal } from "@/components/ui/vertical-cut-reveal"
import { cn } from "@/lib/utils"
import NumberFlow from "@number-flow/react"
import { motion, AnimatePresence } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import { Check, Zap, Building2, Sparkles as SparklesIcon, Loader2, ChevronDown, ShieldCheck, X } from "lucide-react"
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
      <div className="relative z-10 mx-auto flex w-fit rounded-full bg-[#0a0a0a] border border-white/10 p-1">
        <button
          onClick={() => handleSwitch("0")}
          className={cn(
            "relative z-10 w-fit h-9 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-sm font-medium transition-colors",
            selected === "0" ? "text-white" : "text-zinc-400"
          )}
        >
          {selected === "0" && (
            <motion.span
              layoutId="pricing-switch"
              className="absolute top-0 left-0 h-9 w-full rounded-full border border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.3)] bg-gradient-to-t from-emerald-700 to-emerald-600"
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          )}
          <span className="relative">Mensual</span>
        </button>

        <button
          onClick={() => handleSwitch("1")}
          className={cn(
            "relative z-10 w-fit h-9 flex-shrink-0 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-sm font-medium transition-colors",
            selected === "1" ? "text-white" : "text-zinc-400"
          )}
        >
          {selected === "1" && (
            <motion.span
              layoutId="pricing-switch"
              className="absolute top-0 left-0 h-9 w-full rounded-full border border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.3)] bg-gradient-to-t from-emerald-700 to-emerald-600"
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          )}
          <span className="relative flex items-center gap-2">
            Trimestral
            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-bold tracking-wide">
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
    filter: "blur(0px)",
    transition: {
      delay: i * 0.15,
      duration: 0.5,
    },
  }),
  hidden: {
    filter: "blur(8px)",
    y: -16,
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
    <div className="border-b border-white/[0.08] last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left group"
      >
        <span className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors">{q}</span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-zinc-400 flex-shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-sm text-zinc-400 leading-relaxed pb-4">{a}</p>
          </motion.div>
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
}

export default function PricingSection({
  isLoggedIn = false,
  isPro = false,
  priceMonthlyUsd: propPriceMonthlyUsd,
  priceQuarterlyUsd: propPriceQuarterlyUsd,
  quarterlyDiscountPct: propQuarterlyDiscountPct,
  criptoRate = null,
}: PricingSectionProps) {
  const { pricing } = usePricing()
  const [isQuarterly, setIsQuarterly] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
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
      icon: SparklesIcon,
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
      icon: Zap,
      includes: [
        "Todo de Gratis, más:",
        "Portafolios ilimitados",
        "Cotizaciones con actualización frecuente (según la fuente de datos)",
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
      icon: Building2,
      includes: [
        "Todo de PRO, más:",
        "Gestión multi-cliente",
        "Reportes institucionales en PDF",
        "API de datos personalizada",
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
    if (!termsAccepted) {
      setCheckoutError('Para continuar, confirmá que aceptás los Términos, la Política de Reembolsos y el acceso inmediato.')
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
          invitationCode: codeValidation?.valid ? invitationCode : null,
          termsAccepted: true,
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
      className="relative min-h-auto mx-auto bg-[#050505] overflow-x-hidden py-24 px-6 border-t border-white/5"
      ref={sectionRef}
    >
      {/* Sparkles background */}
      <div className="absolute top-0 left-0 right-0 h-80 overflow-hidden [mask-image:radial-gradient(60%_60%,white,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:60px_70px]" />
        <Sparkles
          density={600}
          direction="bottom"
          speed={0.6}
          color="#10b981"
          opacity={0.5}
          className="absolute inset-x-0 bottom-0 h-full w-full [mask-image:radial-gradient(55%_55%,white,transparent_80%)]"
        />
      </div>

      {/* Ambient emerald glow */}
      <div
        className="absolute top-0 left-[20%] right-[20%] w-[60%] h-80 z-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle at center, #10b981 0%, transparent 65%)",
          opacity: 0.08,
          mixBlendMode: "screen",
        }}
      />

      {/* Header */}
      <article className="text-center mb-14 max-w-2xl mx-auto space-y-5 relative z-10">
        <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2">
          <Zap className="w-3.5 h-3.5" />
          <span>Planes PRAGMA</span>
        </div>

        <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-white">
          <VerticalCutReveal
            splitBy="words"
            staggerDuration={0.12}
            staggerFrom="first"
            reverse={true}
            containerClassName="justify-center flex-wrap"
            transition={{
              type: "spring",
              stiffness: 250,
              damping: 40,
              delay: 0,
            }}
          >
            Gobernanza financiera para todos.
          </VerticalCutReveal>
        </h2>

        <TimelineContent
          as="p"
          animationNum={0}
          customVariants={revealVariants}
          className="text-zinc-400 text-base leading-relaxed"
        >
          Desde el inversor individual hasta la gestora institucional. Sin cuentas bancarias conectadas, sin comprometer tu privacidad.
        </TimelineContent>

        <TimelineContent
          as="div"
          animationNum={1}
          customVariants={revealVariants}
          className="pt-2"
        >
          <PricingSwitch onSwitch={togglePricingPeriod} discountPct={quarterlyDiscountPct} />
        </TimelineContent>

        {/* Invitación Code Section (Automático) */}
        <AnimatePresence>
          {validatingCode ? (
            <TimelineContent
              as="div"
              animationNum={1.5}
              customVariants={revealVariants}
              className="pt-6 max-w-md mx-auto w-full flex justify-center"
            >
              <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
            </TimelineContent>
          ) : codeValidation?.valid ? (
            <TimelineContent
              as="div"
              animationNum={1.5}
              customVariants={revealVariants}
              className="pt-6 max-w-md mx-auto w-full"
            >
              <div className="p-3 rounded-lg flex items-start gap-2 text-sm bg-emerald-500/10 border border-emerald-500/30">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="font-semibold text-emerald-400">
                    ¡Referido aplicado! {codeValidation.discountPct}% de descuento
                  </p>
                  <p className="text-emerald-300/70 text-xs">Se aplicará por {codeValidation.validityMonths} meses en tu suscripción</p>
                </div>
              </div>
            </TimelineContent>
          ) : null}
        </AnimatePresence>
      </article>

      {/* Cards */}
      <div className="grid md:grid-cols-3 max-w-5xl gap-5 mx-auto relative z-10">
        {plans.map((plan, index) => {
          const Icon = plan.icon
          return (
            <TimelineContent
              key={plan.name}
              as="div"
              animationNum={2 + index}
              customVariants={revealVariants}
            >
              <motion.div
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="h-full"
              >
                <Card
                  className={cn(
                    "relative text-white h-full flex flex-col",
                    plan.popular
                      ? "border-emerald-500/40 bg-gradient-to-b from-emerald-950/40 via-[#0a0f0b] to-[#050505] shadow-[0px_-8px_120px_-20px_rgba(16,185,129,0.25)] z-20"
                      : "border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-[#050505] z-10"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30">
                      <span className="inline-flex items-center gap-1.5 bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-[0_0_16px_rgba(16,185,129,0.5)]">
                        <Zap className="w-2.5 h-2.5 fill-white" />
                        Más popular
                      </span>
                    </div>
                  )}

                  <CardHeader className="text-left pb-4">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center border",
                        plan.popular
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      )}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold leading-none">{plan.name}</h3>
                        <p className="text-xs text-zinc-400 mt-0.5">{plan.tagline}</p>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-1 min-h-[48px]">
                      {plan.popular ? (
                        <>
                          <span className="text-zinc-400 text-xl font-medium mr-0.5">USD</span>
                          <NumberFlow
                            value={isQuarterly ? priceQuarterlyUsd : priceMonthlyUsd}
                            className="text-3xl font-bold text-white"
                          />
                          <span className="text-zinc-400 text-sm ml-0.5">
                            /{isQuarterly ? "trimestre" : "mes"}
                          </span>
                        </>
                      ) : plan.price === null ? (
                        <span className="text-3xl font-bold text-zinc-300">A consultar</span>
                      ) : (
                        <span className="text-3xl font-bold text-zinc-300">Gratis</span>
                      )}
                    </div>

                    {plan.popular && criptoRate && (
                      <p className="text-[11px] text-zinc-400 font-medium -mt-1">
                        ≈ ARS {Math.round((isQuarterly ? priceQuarterlyUsd : priceMonthlyUsd) * criptoRate).toLocaleString('es-AR')}
                        {isQuarterly ? "/trimestre" : "/mes"} al dólar cripto
                      </p>
                    )}

                    {plan.popular && isQuarterly && (
                      <p className="text-[11px] text-emerald-400/80 font-medium">
                        Equivale a USD {(priceQuarterlyUsd / 3).toFixed(2)}/mes · Ahorrás {quarterlyDiscountPct}% vs mensual
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="pt-0 flex flex-col flex-1">
                    {/* Botón contextual según plan y estado de sesión */}
                    {plan.popular ? (
                      isPro ? (
                        <div className="w-full mb-6 px-4 py-3 text-sm font-semibold rounded-xl text-center border border-emerald-500/30 text-emerald-400 bg-emerald-500/10 flex items-center justify-center gap-2 cursor-default">
                          <Check className="w-4 h-4" />
                          Ya sos PRO
                        </div>
                      ) : (
                        <button
                          onClick={handleProClick}
                          disabled={checkoutLoading}
                          className="w-full mb-6 px-4 py-3 text-sm font-semibold rounded-xl text-center transition-all duration-200 flex items-center justify-center gap-2 bg-gradient-to-b from-emerald-500 to-emerald-700 shadow-[0_4px_20px_rgba(16,185,129,0.35)] border border-emerald-500/50 text-white hover:shadow-[0_4px_28px_rgba(16,185,129,0.5)] hover:from-emerald-400 hover:to-emerald-600 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {checkoutLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isLoggedIn ? 'Pagar con Mercado Pago' : 'Crear cuenta para activar PRO'}
                        </button>
                      )
                    ) : plan.name === 'Gratis' ? (
                      <Link
                        href={isLoggedIn ? '/dashboard' : '/auth'}
                        className="w-full mb-6 px-4 py-3 text-sm font-semibold rounded-xl text-center transition-all duration-200 block bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20 hover:text-white active:scale-95"
                      >
                        {isLoggedIn ? 'Ir al Dashboard' : 'Comenzar gratis'}
                      </Link>
                    ) : (
                      <Link
                        href={plan.href}
                        className="w-full mb-6 px-4 py-3 text-sm font-semibold rounded-xl text-center transition-all duration-200 block bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20 hover:text-white active:scale-95"
                      >
                        {plan.buttonText}
                      </Link>
                    )}

                    {plan.popular && !isPro && isLoggedIn && (
                      <div className="flex items-start gap-2 mb-4 -mt-3">
                        <input
                          id="checkout-terms"
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => { setTermsAccepted(e.target.checked); if (e.target.checked) setCheckoutError('') }}
                          className="mt-0.5 w-4 h-4 accent-emerald-500 shrink-0"
                        />
                        <label htmlFor="checkout-terms" className="text-xs text-zinc-300 leading-relaxed cursor-pointer">
                          Acepto los <Link href="/terms" className="underline underline-offset-2">Términos</Link> y la <Link href="/refunds" className="underline underline-offset-2">Política de Reembolsos</Link>. Solicito el acceso inmediato al Plan PRO y entiendo que, cuando la ley lo permita, pierdo el derecho de desistimiento. La suscripción se renueva automáticamente hasta que la canceles.
                        </label>
                      </div>
                    )}

                    {/* Trust badge MP */}
                    {plan.popular && !isPro && (
                      <div className="flex items-center justify-center gap-1.5 mb-4 -mt-3">
                        <ShieldCheck className="w-3 h-3 text-zinc-400" />
                        <span className="text-[10px] text-zinc-400 font-medium">Pagos procesados por Mercado Pago</span>
                      </div>
                    )}

                    {/* Error de checkout */}
                    {plan.popular && checkoutError && (
                      <p role="alert" className="text-xs text-red-400 mb-4 -mt-3 leading-relaxed">{checkoutError}</p>
                    )}

                    <div className="space-y-2.5 pt-4 border-t border-white/[0.08] flex-1">
                      <h4 className={cn(
                        "font-semibold text-xs uppercase tracking-wider mb-3",
                        plan.popular ? "text-emerald-400" : "text-zinc-400"
                      )}>
                        {plan.includes[0]}
                      </h4>
                      <ul className="space-y-2">
                        {plan.includes.slice(1).map((feature, featureIndex) => (
                          <li
                            key={featureIndex}
                            className="flex items-center gap-2.5"
                          >
                            <span className={cn(
                              "w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0",
                              plan.popular
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-white/5 text-zinc-400"
                            )}>
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                            <span className="text-sm text-zinc-400 leading-tight">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TimelineContent>
          )
        })}
      </div>

      {/* Fine print */}
      <p className="text-center text-xs text-zinc-400 mt-8 relative z-10">
        Precios en USD. El cobro se procesa en ARS al tipo de cambio del día vía Mercado Pago.
        <br />
        Podés cancelar la renovación automática en cualquier momento desde Configuración. Sin penalidades.
      </p>

      {/* FAQ */}
      <div className="relative z-10 max-w-2xl mx-auto mt-20">
        <h3 className="text-center text-xl font-bold text-white mb-2">Preguntas frecuentes</h3>
        <p className="text-center text-sm text-zinc-400 mb-8">Todo lo que necesitás saber antes de suscribirte.</p>
        <div className="rounded-2xl bg-zinc-900/40 border border-white/5 px-6 py-2">
          {FAQ_ITEMS.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </div>
    </section>
  )
}
