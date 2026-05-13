# Auditoría de Experiencia de Usuario — PRAGMA.investments

**Auditor:** Investigador Principal de UX / Arquitecto de Información / Diseñador de Producto  
**Fecha:** 2026-05-13  
**Alcance:** Cobertura total de la plataforma — Marketing, Auth, Dashboard (todos los submódulos), Admin, Dashmock, APIs, Componentes UI, Estados, Flujos, Microinteracciones  
**Metodología:** Auditoría heurística (10 heurísticas de Nielsen), Análisis de Arquitectura de Información, Revisión de código fuente (Next.js App Router + Tailwind v4), Evaluación de carga cognitiva, Mapeo de modelos mentales  
**Estado:** COMPLETO — Hallazgos documentados con diagnóstico técnico y solución arquitectónica de alta fidelidad

---

## Índice de Severidad

| Grado | Etiqueta | Definición |
|-------|----------|------------|
| 🔴 CRÍTICO | Bloqueante | Impide completar una tarea, corrompe datos, o produce un estado irrecuperable |
| 🟠 ALTO | Fricción severa | Degrada significativamente la experiencia, viola estándares de accesibilidad, o causa errores frecuentes |
| 🟡 MEDIO | Fricción moderada | Inconsistencia, ambigüedad, o carga cognitiva innecesaria sin bloqueo funcional |
| 🟢 BAJO | Pulido | Oportunidad de refinamiento estético, microcopy, o animación |

---

## 0. Resumen Ejecutivo

PRAGMA.investments presenta una base técnica sólida con un sistema de tokens CSS maduro, una arquitectura de componentes bien segmentada y un andamiaje visual dark-mode de alta calidad. Sin embargo, emergen **tres categorías de fricción sistémica**:

1. **Discontinuidad en la Arquitectura de Información**: La navegación entre espacios (Marketing → Auth → Dashboard → Admin) carece de transiciones semánticas. El modelo mental del usuario se rompe al cruzar el «puente de autenticación» porque el layout, el tono y la jerarquía cambian sin señal de orientación.

2. **Latencia de feedback cognitivo en formularios críticos**: El formulario de transacciones (corazón de la propuesta de valor) carece de validación inline, previsualización de impacto en portafolio, y confirmación reversible. El usuario opera con información incompleta sobre las consecuencias de sus acciones.

3. **Superficie de error silencioso**: Múltiples componentes fallan sin notificación al usuario (búsqueda de mercado sin resultados, gráficos sin datos, exportaciones sin contenido). El sistema no comunica su estado interno, generando incertidumbre.

---

## 1. Arquitectura de Información & Navegación

### UX-IA-01 — Ruptura de modelo mental entre espacios Marketing → Auth → Dashboard (🔴 CRÍTICO)

**Diagnóstico:**  
El usuario transita por tres capas de experiencia con identidades visuales y patrones de navegación inconexos:

1. **Marketing** (`/`): `LandingNav` horizontal con enlaces a `/pricing`, `/simulador`, `/blog`, etc.
2. **Auth** (`/auth`): Layout mínimo sin navegación, single `AuthButton` de Google OAuth.
3. **Dashboard** (`/dashboard`): Sidebar vertical `DashboardNav` con grupos colapsables + `TopHeader` con dropdown de portafolios.

El corte entre Auth y Dashboard es particularmente brusco: tras login exitoso, el usuario aterriza en un layout completamente diferente sin transición, sin onboarding progresivo, y sin señal de «dónde estoy» relativa al espacio anterior. No hay breadcrumbs, no hay un «hilo de Ariadna» que conecte los espacios.

**Solución arquitectónica:**

```tsx
// En dashboard/layout.tsx — agregar un script de transición progresiva
// que detecte primer login y muestre un "portal reveal" animado

// En el componente de onboarding (onboarding-tour.tsx):
// - Estado "first_login_detected": mostrar overlay con
//   "Bienvenido a tu panel de governance" + destello del logo
// - Esto puentea el gap cognitivo entre la página de auth y el dashboard

// Agregar breadcrumbs contextuales en TopHeader cuando
// el usuario navega entre subsecciones del dashboard:
<Breadcrumbs
  items={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: activeSection, href: null }
  ]}
/>
```

**Implementación específica:**  
Crear un componente `<AuthTransitionGate>` que, en el primer render del dashboard post-login, muestre una animación de «portal reveal» con el mensaje «Acceso concedido. Iniciando sesión de governance...». Esto resuelve la discontinuidad temporal entre el click en AuthButton y la aparición del dashboard.

---

### UX-IA-02 — Ausencia de breadcrumbs en dashboard con anidamiento profundo (🟠 ALTO)

**Diagnóstico:**  
Dashboard tiene rutas anidadas de 3-4 niveles de profundidad:
- `/dashboard/analytics` → analytics de un activo
- `/dashboard/transactions/add` → formulario de alta
- `/dashboard/transactions/add?symbol=AAPL&type=BUY` → con parámetros

Pero **no hay breadcrumbs** en ninguna vista. El único indicador de posición es el highlighting en el sidebar (`pathname === item.href`), que falla cuando se navega a subrutas porque la comparación es exacta (no hay match `pathname.startsWith()`). Ejemplo: en `/dashboard/analytics`, el nav item «Analytics» no se ilumina porque `pathname === '/dashboard/analytics'` usa el operador exacto mientras que la ruta puede ser `/dashboard/analytics?symbol=AAPL`.

**Solución:**

```tsx
// dashboard-nav.tsx:131 — Cambiar comparación exacta por startsWith
// para que las subrutas iluminen correctamente el nav item padre

// ANTES:
const isActive = item.href ? pathname === item.href : false

// DESPUÉS:
const isActive = item.href
  ? item.href === basePath
    ? pathname === basePath  // Exact match solo para la raíz
    : pathname.startsWith(item.href + '/') || pathname === item.href
  : false
```

Agregar breadcrumbs dinámicos en `TopHeader`:

```tsx
// En top-header.tsx — componente Breadcrumbs
function Breadcrumbs({ pathname }: { pathname: string }) {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length <= 1) return null

  const labels: Record<string, string> = {
    'dashboard': 'Panel',
    'analytics': 'Analytics',
    'transactions': 'Operaciones',
    'positions': 'Posiciones',
    'exposure': 'Exposición',
    'heatmap': 'Mapa de Calor',
    'bonds': 'Bonos',
    'diagnostic': 'Diagnóstico',
    'audit': 'Bitácora',
    'add': 'Nueva',
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[10px] text-zinc-600">
      {segments.slice(0, -1).map((seg, i) => (
        <span key={seg} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="w-2.5 h-2.5" />}
          <span>{labels[seg] || seg}</span>
        </span>
      ))}
    </nav>
  )
}
```

---

### UX-IA-03 — Admin Nav: íconos sin etiqueta ni tooltip en mobile (🟠 ALTO)

**Diagnóstico:**  
`src/components/admin/admin-nav.tsx` proporciona un `AdminMobileNav` para el breakpoint móvil. El `AdminNav` de escritorio usa íconos + texto, pero el menú mobile (que se activa con un botón hamburguesa en el header) depende exclusivamente del ícono del usuario. La navegación administrativa es un conjunto de íconos abstractos sin contexto textual, violando la heurística de «Reconocimiento en lugar de recuerdo».

**Solución:**
```tsx
// admin-nav.tsx — agregar texto junto a íconos en mobile,
// o al menos tooltips persistentes.
// La variante mobile debería ser un drawer que liste items con ícono + label:
<div className="flex flex-col gap-1">
  {adminNavItems.map(item => (
    <Link
      key={item.href}
      href={item.href}
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
    >
      <item.icon className="w-5 h-5" />
      <span>{item.label}</span>
    </Link>
  ))}
</div>
```

---

### UX-IA-04 — Sin indicador de portafolio activo en vista global (🟡 MEDIO)

**Diagnóstico:**  
El dashboard tiene un selector de portafolios en `TopHeader` que muestra el nombre del portafolio activo. Sin embargo, cuando se selecciona «Todas las cuentas» (activeId = null), no hay un indicador visual claro de que se está viendo información agregada. El título cambia a «Todas las cuentas» pero los datos totales (net worth, posiciones) no tienen un label adicional que aclare que son la sumatoria de todos los portafolios.

**Solución:**
```tsx
// top-header.tsx — cuando activeId === null
// agregar un badge "Global" al lado de "Todas las cuentas"
<span className="flex items-center gap-2">
  Todas las cuentas
  <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded-md border border-emerald-500/20">
    GLOBAL
  </span>
</span>
```

---

## 2. Flujo de Autenticación

### UX-AUTH-01 — Auth page: sin feedback de carga durante redirect post-login (🟠 ALTO)

**Diagnóstico:**  
`src/app/auth/page.tsx` renderiza un `AuthButton` (Google OAuth). Tras autenticación exitosa, Supabase redirects al callback handler, que a su vez redirige a `/dashboard`. Durante esta cadena:
1. El usuario hace click en «Ingresar con Google»
2. Aparece el popup de Google (o redirect)
3. Tras autorizar, el popup se cierra y...
4. **Pantalla congelada**: la página `/auth` sigue visible mientras el servidor procesa la sesión
5. Eventualmente un `redirect('/dashboard')` server-side refresca la página
6. Aparece el layout del dashboard

Entre los pasos 3 y 6 hay ~1-3s de pantalla congelada sin spinner, sin mensaje de transición. El usuario no sabe si el login fue exitoso o si debe hacer algo.

**Solución:**

```tsx
// auth/page.tsx — agregar un estado de transición post-auth
// Mejor: convertir la página a client component con detección de sesión

'use client'

export default function AuthPage() {
  const [isTransitioning, setIsTransitioning] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Detectar si ya hay sesión activa (post-callback)
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setIsTransitioning(true)
        // Pequeño delay para mostrar la transición
        setTimeout(() => router.push('/dashboard'), 800)
      }
    })
  }, [])

  if (isTransitioning) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <motion.div ...>
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400 mt-4">Iniciando sesión...</p>
        </motion.div>
      </div>
    )
  }

  // ... resto del contenido actual
}
```

---

### UX-AUTH-02 — Auth error page: sin copy de recuperación contextual (🟡 MEDIO)

**Diagnóstico:**  
`src/app/auth/auth-code-error/page.tsx` tiene un diseño visualmente correcto (ícono, título, descripción, CTA dual), pero:
1. El mensaje «El enlace ha expirado» es genérico y no cubre otros errores de auth (sesión revocada, código inválido, error de proveedor OAuth)
2. El CTA principal «Solicitar nuevo acceso» redirige a `/auth` pero no preserva el contexto del error (el usuario llega a la página de login sin saber qué pasó)
3. No hay auto-detección del tipo de error basado en query params

**Solución:**
```tsx
// auth-code-error/page.tsx — con detección de tipo de error
'use client'
import { useSearchParams } from 'next/navigation'

export default function AuthCodeError() {
  const params = useSearchParams()
  const errorCode = params.get('error_code') || params.get('error')
  
  const errorConfig = getErrorConfig(errorCode)
  // getErrorConfig mapea códigos a título, descripción, CTA
  // Por ejemplo: 'expired_token', 'access_denied', 'invalid_request'
  
  return (
    <div>
      <ShieldAlert className="w-10 h-10 text-red-400" />
      <h1>{errorConfig.title}</h1>
      <p>{errorConfig.description}</p>
      <Link href="/auth" className="...">
        {errorConfig.ctaLabel}
      </Link>
    </div>
  )
}
```

---

## 3. Dashboard Shell & Layout

### UX-SHELL-01 — `--app-bg` token existente pero `bg-[var(--app-bg)]` causa flash blanco en SSR (🟠 ALTO)

**Diagnóstico:**  
El token `--app-bg: #050505` está definido en `globals.css` (línea 118). Sin embargo, `dashboard-shell.tsx` usa `bg-[var(--app-bg)]` que resuelve correctamente. El problema es que durante SSR, el CSS del cliente todavía no ha hidratado, resultando en un flash de `transparent` (background ausente) antes de que el CSS variable se aplique.

Además, `top-header.tsx` línea 296 usa `bg-[var(--app-bg)]/80` con opacidad, que también depende de la correcta resolución de la variable CSS en runtime.

**Solución:**
```tsx
// dashboard-shell.tsx — fallback explícito
<div className="min-h-screen bg-[#050505] bg-[var(--app-bg)] flex flex-col md:grid ...">
  {/* El primer valor (#050505) es el fallback inmediato.
      El segundo (var(--app-bg)) sobreescribe cuando la variable existe. */}
  {children}
</div>
```

---

### UX-SHELL-02 — Sidebar: colapso no preserva scroll position al re-expandir (🟡 MEDIO)

**Diagnóstico:**  
`DashboardNav` permite colapsar/expandir la sidebar, y los items colapsados muestran tooltip al hover. Sin embargo, cuando el usuario expande la sidebar después de haber scrolleado, el scroll position se pierde porque el contenedor `overflow-y-auto` se re-renderiza con contenido de ancho diferente.

**Solución:**
```tsx
// dashboard-nav.tsx — preservar scroll position con useRef
const navRef = useRef<HTMLDivElement>(null)
const scrollPosRef = useRef(0)

// Guardar scroll antes de colapsar
<button onClick={() => {
  scrollPosRef.current = navRef.current?.scrollTop || 0
  toggle()
}} ... />

// Restaurar scroll después de expandir
useEffect(() => {
  if (!collapsed && navRef.current) {
    requestAnimationFrame(() => {
      navRef.current!.scrollTop = scrollPosRef.current
    })
  }
}, [collapsed])

// Aplicar ref al nav:
<nav ref={navRef} className="flex-1 mt-1 overflow-y-auto ...">
```

---

### UX-SHELL-03 — TopHeader: dropdowns no cierran con tecla Escape (🟡 MEDIO)

**Diagnóstico:**  
En `top-header.tsx`, los dropdowns (portafolio, notificaciones, export) se abren y cierran con click. Pero no hay manejo de tecla `Escape` para cerrarlos, lo que viola el patrón WAI-ARIA para flyout/dropdown. El usuario de teclado queda atrapado en el dropdown abierto.

**Solución:**
```tsx
// top-header.tsx — agregar handler de Escape en cada dropdown
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsDropdownOpen(false)
      setIsNotifOpen(false)
      setIsExportOpen(false)
    }
  }
  document.addEventListener('keydown', handleKeyDown)
  return () => document.removeEventListener('keydown', handleKeyDown)
}, [])
```

---

## 4. Formularios y Entrada de Datos

### UX-FORM-01 — AddTransactionForm: sin validación inline, solo post-submit (🔴 CRÍTICO)

**Diagnóstico:**  
`src/components/dashboard/add-transaction-form.tsx` usa `transactionSchema.safeParse()` (Zod) **solo en submit** (línea 315-321). No hay validación inline por campo. Esto significa:
1. El usuario completa cantidad, precio, y hace submit
2. El servidor valida: ve un error genérico «Error de validación: ...»
3. **El formulario no resalta qué campo está mal**: Zod devuelve un mensaje concatenado que el usuario no puede mapear visualmente
4. Si el usuario no ve el detalle del error, no sabe qué corrigir

Además, el campo de cantidad (`input type="number" step="any"`) no tiene `min`, `max`, ni `required` semántico — permite valores negativos y NaN sin feedback inmediato.

**Solución:**

Implementar un hook de validación inline con `zod`:

```tsx
// add-transaction-form.tsx — validación inline por campo
import { useForm } from '...' // o validación manual con estado

// Estado de errores por campo
const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

const validateField = (field: string, value: any) => {
  // Validación parcial del schema Zod
  const fieldSchema = {
    quantity: z.number().positive('La cantidad debe ser positiva'),
    price_per_unit: z.number().positive('El precio debe ser positivo').optional(),
    portfolio_id: z.string().min(1, 'Seleccioná un portafolio'),
    asset_symbol: z.string().min(1, 'Seleccioná un activo'),
  }[field]

  if (!fieldSchema) return
  const result = fieldSchema.safeParse(value)
  setFieldErrors(prev => ({
    ...prev,
    [field]: result.success ? '' : result.error.issues[0].message
  }))
}

// En cada input:
<input
  onChange={e => {
    setQty(e.target.value)
    validateField('quantity', parseFloat(e.target.value))
  }}
  aria-invalid={!!fieldErrors.quantity}
  aria-describedby={fieldErrors.quantity ? 'qty-error' : undefined}
/>
{fieldErrors.quantity && (
  <p id="qty-error" className="text-[10px] text-red-400 mt-1">{fieldErrors.quantity}</p>
)}
```

Además, reemplazar el `<select>` nativo de portafolio (línea 419) por un componente personalizado con preview del balance actual del portafolio, para que el usuario vea el saldo antes de seleccionar.

---

### UX-FORM-02 — QuickAddModal: batch mode permite enviar sin precio (🟠 ALTO)

**Diagnóstico:**  
En `quick-add-modal.tsx`, el batch mode permite enviar lotes sin precio. La línea 195-196 dice:
```tsx
const needsMarketPrice = validLots.some(l => !parseFloat(l.price))
const marketPrice = needsMarketPrice ? await fetchCurrentPrice(selectedAsset.symbol) : null
```

Si `fetchCurrentPrice` falla (devuelve null) y algún lote no tiene precio, `finalPrice` se convierte en `null`. El insert a Supabase guardará `price_per_unit: null`. La transacción queda registrada sin precio, lo que produce cálculos incorrectos de ROI, cost basis, etc.

**Solución:**
```tsx
// quick-add-modal.tsx — validación estricta antes de enviar
if (batchMode) {
  const validLots = lots.filter(l => parseFloat(l.qty) > 0)
  
  // Verificar que todos los lotes tengan precio
  const lotsWithoutPrice = validLots.filter(l => !parseFloat(l.price))
  
  if (lotsWithoutPrice.length > 0) {
    // Intentar fetch de precio de mercado
    const marketPrice = await fetchCurrentPrice(selectedAsset.symbol)
    if (!marketPrice) {
      toast.error({
        title: `No se encontró precio de mercado para ${selectedAsset.symbol}`,
        description: 'Ingresá el precio manualmente o intentá de nuevo'
      })
      return
    }
    // Usar marketPrice para los lotes sin precio
  }
}
```

---

### UX-FORM-03 — Contact form: `<input>` raw sin uso de componente UI (🟡 MEDIO)

**Diagnóstico:**  
`contact/page.tsx:166-215` usa inputs HTML nativos con clases hardcodeadas en vez del componente `<Input>` de `@/components/ui/input.tsx`. Esto causa inconsistencia visual: los inputs del formulario de contacto tienen `bg-zinc-900 border-zinc-800` mientras que el resto del sistema usa `--input-bg-default: rgba(255,255,255,0.03)` y `--input-border-default: rgba(255,255,255,0.10)`.

El formulario también carece de:
- Validación de email con feedback visual
- Confirmación post-envío (el server action retorna pero no muestra toast ni mensaje)
- Rate limiting (no hay protección contra spam)

**Solución:**
```tsx
// contact/page.tsx — migrar a Input component + server action con feedback

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

// Campo de email con validación:
<Input
  type="email"
  name="email"
  required
  placeholder="tu@email.com"
  error={!!errors.email}
  aria-describedby="email-error"
/>
{errors.email && (
  <p id="email-error" className="text-[10px] text-red-400">{errors.email}</p>
)}
```

---

### UX-FORM-04 — Selector de categoría de activo: opción «Bonos» tiene clases inconsistentes (🟢 BAJO)

**Diagnóstico:**  
`add-transaction-form.tsx` línea 471:
```tsx
<option value="BOND" className="bg-zinc-950 text-white cursor-pointer hover:bg-zinc-800">Bonos</option>
```
Esta opción tiene `cursor-pointer` y `hover:bg-zinc-800` mientras que las demás opciones solo tienen `bg-zinc-950 text-white`. En un `<option>` nativo, `hover:` y `cursor-pointer` no tienen efecto — el renderizado del `<option>` lo controla el SO/navegador. Esto es código CSS muerto que sugiere que originalmente se planeó un componente personalizado.

**Solución:**
```tsx
// Eliminar clases que no afectan <option> nativo:
<option value="BOND" className="bg-zinc-950 text-white">Bonos</option>
// Considerar migrar <select> a un componente personalizado tipo Command o Dropdown
// para tener control total de estilo y comportamiento.
```

---

## 5. Visualización de Datos y Feedback

### UX-DATA-01 — Empty states: ausentes en 7 vistas críticas del dashboard (🔴 CRÍTICO)

**Diagnóstico:**  
El componente `EmptyState` existe en `src/components/shared/empty-state.tsx` y está correctamente implementado con variantes de ícono, título, descripción y CTA. Sin embargo, **no se usa en ninguna vista real**. Las siguientes rutas no tienen empty state:

1. `/dashboard/analytics` — Si no hay datos del activo, muestra gráfico vacío
2. `/dashboard/exposure` — Sin posiciones, el dashboard de exposición está en blanco
3. `/dashboard/heatmap` — Sin datos, solo fondo negro
4. `/dashboard/bonds` — Sin holdings de bonos, tabla vacía
5. `/dashboard/analysis` — Sin transacciones, análisis en blanco
6. `/dashboard/positions` — Sin posiciones abiertas, tabla vacía
7. `/dashboard/transactions` — Sin historial, lista vacía

El único lugar que implementa un fallback es `add-transaction-form.tsx` línea 371-383, que verifica portafolios === 0 y muestra un CTA para crear portafolio.

**Solución arquitectónica:**

Crear un wrapper `<DataBoundary>` que se use en todas las vistas:

```tsx
// components/shared/data-boundary.tsx
'use client'

import { EmptyState } from './empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertTriangle, Inbox, Search, Wallet } from 'lucide-react'

type DataStatus = 'loading' | 'empty' | 'error' | 'success'

interface DataBoundaryProps {
  status: DataStatus
  emptyIcon?: LucideIcon
  emptyTitle?: string
  emptyDescription?: string
  emptyActionLabel?: string
  emptyActionHref?: string
  errorMessage?: string
  onRetry?: () => void
  children: React.ReactNode
}

export function DataBoundary({
  status,
  emptyIcon = Inbox,
  emptyTitle = 'Sin datos',
  emptyDescription = 'No hay información disponible para mostrar.',
  emptyActionLabel,
  emptyActionHref,
  errorMessage,
  onRetry,
  children
}: DataBoundaryProps) {
  if (status === 'loading') return <Skeleton className="w-full h-64 rounded-2xl" />
  
  if (status === 'error') {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Error al cargar datos"
        description={errorMessage || 'Ocurrió un problema al obtener la información.'}
        actionLabel={onRetry ? 'Reintentar' : undefined}
        onAction={onRetry}
      />
    )
  }

  if (status === 'empty') {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        actionHref={emptyActionHref}
      />
    )
  }

  return <>{children}</>
}
```

Aplicar en cada vista:
```tsx
// exposure/page.tsx
<DataBoundary
  status={exposureData.length === 0 ? 'empty' : 'success'}
  emptyIcon={PieChart}
  emptyTitle="Sin exposición calculada"
  emptyDescription="Agregá transacciones para ver tu distribución por sector y moneda."
  emptyActionLabel="Ir a operaciones"
  emptyActionHref="/dashboard/transactions/add"
>
  <ExposureDashboard ... />
</DataBoundary>
```

---

### UX-DATA-02 — Gráficos Recharts sin dimensiones fijas causan CLS (🟠 ALTO)

**Diagnóstico:**  
Múltiples componentes usan `<ResponsiveContainer>` de Recharts sin dimensiones contenedoras fijas:
- `benchmark-chart.tsx` — `<ResponsiveContainer width="100%" height="100%">`
- `allocation-chart.tsx` — similar
- `coherence-radar.tsx` — similar
- `sector-distribution.tsx` — similar

Cuando estos contenedores no tienen altura mínima definida por el padre, el gráfico se renderiza con `height: 0` inicialmente, y luego Recharts ajusta el SVG. Durante SSR esto produce un Cumulative Layout Shift (CLS) que Google Core Web Vitals penaliza.

El proyecto tiene el componente `Skeleton` (con shimmer scan-line), pero no se usa como placeholder de gráficos.

**Solución:**
```tsx
// Para cada contenedor de gráfico, proveer min-height y un skeleton state:

// benchmark-chart.tsx
const [isMounted, setIsMounted] = useState(false)

useEffect(() => { setIsMounted(true) }, [])

if (!isMounted) {
  return (
    <div className="w-full h-[300px] rounded-2xl bg-zinc-900/50 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
    </div>
  )
}

return (
  <div className="w-full h-[300px]">
    <ResponsiveContainer width="100%" height="100%">
      {/* ... */}
    </ResponsiveContainer>
  </div>
)
```

---

### UX-DATA-03 — SmartSearch: sin feedback cuando la API no retorna resultados (🟡 MEDIO)

**Diagnóstico:**  
`smart-search.tsx` llama a `/api/market/search?q=...` con debounce de 300ms. Cuando la API retorna un array vacío (sin resultados para el query), el componente muestra «Sin resultados». Pero cuando la API falla (error HTTP, timeout), el catch silencioso en `smart-search.tsx` línea 82-83 simplemente ignora el error y deja los resultados previos visibles. El usuario nunca sabe que la búsqueda falló.

**Solución:**
```tsx
// smart-search.tsx — agregar estado de error
const [searchError, setSearchError] = useState(false)

useEffect(() => {
  if (!debouncedQuery) {
    setSearchResults([])
    setSearchError(false)
    return
  }
  setSearching(true)
  setSearchError(false)
  
  fetch(`/api/market/search?q=${encodeURIComponent(debouncedQuery)}`)
    .then(r => {
      if (!r.ok) throw new Error('Search failed')
      return r.json()
    })
    .then(data => {
      setSearchResults(data)
      if (data.length === 0) {
        // Mostrar empty state contextual
      }
    })
    .catch(() => {
      setSearchResults([])
      setSearchError(true)
    })
    .finally(() => setSearching(false))
}, [debouncedQuery])

// En el render:
{searchError && (
  <div className="p-3 text-center">
    <p className="text-[10px] text-red-400">Error al buscar. Verificá tu conexión.</p>
    <button onClick={retrySearch} className="text-[10px] text-sky-400 underline mt-1">Reintentar</button>
  </div>
)}
```

Además, el endopoint `/api/market/search` no tiene un timeout definido. Si Finnhub o CoinCap están lentos, la petición puede tardar >10s sin que el usuario reciba feedback de que algo está pasando.

---

### UX-DATA-04 — No hay feedback de «procesando» en acciones de export (🟡 MEDIO)

**Diagnóstico:**  
`top-header.tsx` implementa tres exportaciones (PDF, CSV, JSON). Las exportaciones CSV y JSON no muestran estado de carga: el dropdown se cierra inmediatamente y aparece el toast después de ~1-3s. La exportación PDF sí maneja `setIsExportingPDF(true)` con un spinner. Hay asimetría de feedback entre los tres formatos.

**Solución:**
```tsx
// top-header.tsx — unificar feedback de exportación
// Convertir a un patrón de handler único:
const handleExport = async (format: 'pdf' | 'csv' | 'json') => {
  setIsExportOpen(false)
  setIsExporting(true)  // estado global de exportación

  const toastId = toast.loading({
    title: `Generando ${format.toUpperCase()}...`
  })

  try {
    // ...
    toast.success({ id: toastId, title: `${format.toUpperCase()} exportado correctamente` })
  } catch {
    toast.error({ id: toastId, title: `Error exportando ${format.toUpperCase()}` })
  } finally {
    setIsExporting(false)
  }
}
```

---

## 6. Microinteracciones, Animación y Estados

### UX-MICRO-01 — ToggleSwitch en Asset Class: sin transición de estado intermedio (🟡 MEDIO)

**Diagnóstico:**  
El componente `ToggleSwitch` en `top-header.tsx` (línea 23-36) anima el knob entre estados `on`/`off` con transición CSS de 200ms. Sin embargo, al hacer toggle de una clase de activo, el cambio de visibilidad en el dashboard es instantáneo (no hay transición de fade out/in de las posiciones ocultas). El switch se mueve pero los datos desaparecen abruptamente sin animación.

**Solución:**
```tsx
// En el dashboard page.tsx o componente que filtra por asset class:
// Usar AnimatePresence con layout prop para animar la salida/entrada de posiciones

<AnimatePresence mode="popLayout">
  {positions
    .filter(p => visibleClasses.includes(p.assetClass))
    .map(position => (
      <motion.div
        key={position.symbol}
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      >
        <PositionCard ... />
      </motion.div>
    ))}
</AnimatePresence>
```

Esto sincroniza la microinteracción del ToggleSwitch con el contenido del dashboard, creando una sensación de «física» conectada entre el control y su efecto.

---

### UX-MICRO-02 — Leak Finder y Diagnóstico: sin progreso asíncrono detallado (🟠 ALTO)

**Diagnóstico:**  
`/dashboard/leak-finder` y `/dashboard/diagnostic` son herramientas que implican análisis algorítmico de datos. El diagnóstico especialmente usa `driver.js` para tour y calcula métricas de gastos. Sin embargo, cuando el usuario ejecuta un análisis:
1. No hay indicador de progreso (solo un spinner genérico)
2. No hay microcopy que explique qué está pasando («Analizando gastos recurrentes...», «Calculando exposición...»)
3. No hay cancelación de operaciones largas

**Solución:**
```tsx
// En diagnostic-components.tsx — crear un AnalisysProgress component
function AnalysisProgress({ stage }: { stage: string }) {
  const stages = [
    { id: 'fetching', label: 'Obteniendo transacciones...' },
    { id: 'categorizing', label: 'Categorizando gastos...' },
    { id: 'detecting', label: 'Detectando patrones recurrentes...' },
    { id: 'calculating', label: 'Calculando métricas...' },
    { id: 'done', label: 'Análisis completo' },
  ]

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-zinc-900/50 border border-white/5">
      <div className="flex items-center gap-2">
        <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
        <span className="text-xs font-medium text-zinc-300">{stages.find(s => s.id === stage)?.label}</span>
      </div>
      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-emerald-500 rounded-full"
          animate={{ width: ['0%', '100%'] }}
          transition={{ duration: 3, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}
```

---

### UX-MICRO-03 — Privacy Mode: inconsistencia entre global y local (🟠 ALTO — ya identificado en tryfix-UI.md FX-24, confirmado aquí)

**Diagnóstico:**  
El `PrivacyMode` se gestiona desde `PriceContext` (global) pero `position-card.tsx` tiene su propio `useState(false)` local que no se sincroniza. El usuario activa privacidad desde el TopHeader → el NetWorthHero se oculta, pero las position cards siguen mostrando valores. Esto fue reportado en el audit previo (FX-24), pero verifico que la implementación actual **aún tiene el estado local en position-card.tsx**.

**Solución:**
Ya documentada en FX-24 del audit anterior. Verificar que la migración a `useSettings().privacyMode` se haya aplicado. Si no, aplicar.

---

## 7. Accesibilidad

### UX-A11Y-01 — Sin skip-to-content link (🟠 ALTO)

**Diagnóstico:**  
El layout raíz (`src/app/layout.tsx`) no tiene un enlace «Saltar al contenido» (`skip-to-content`). Los usuarios de teclado y lectores de pantalla deben tabular a través de todo el nav (marketing: LandingNav + 7+ links; dashboard: sidebar con 12+ items + TopHeader con 5+ botones) antes de llegar al contenido principal.

**Solución:**
```tsx
// layout.tsx — agregar skip link como primer elemento del body
<body>
  <SkipToContent />
  {children}
</body>

// Componente SkipToContent:
function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded-xl focus:text-sm focus:font-bold focus:outline-none focus:shadow-xl"
    >
      Saltar al contenido principal
    </a>
  )
}
```

Y en cada layout, agregar `id="main-content"` al `<main>`:
```tsx
<main id="main-content" className="flex flex-col flex-1 ...">
```

---

### UX-A11Y-02 — Focus indicators insuficientes en interactive elements (🟠 ALTO)

**Diagnóstico:**  
El proyecto usa globalmente `focus-visible:outline-none` y define `--btn-focus-ring` y `--input-focus-ring` como tokens. Sin embargo:
1. Muchos elementos interactivos no implementan `focus-visible:` — se verifica que `dashboard-nav.tsx` lo aplica en botones, pero `top-header.tsx` tiene múltiples `<button>` sin focus ring (ej. dropdown toggle de portafolio, notificación bell)
2. Los `<Link>` de navegación no tienen `focus-visible:` en la mayoría de los casos
3. El componente `LimelightNav` después de FX-07 ya usa `<button>`, pero el `focus-visible:` solo se aplica con `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-lg` — el ring blanco sobre fondo claro tiene contraste insuficiente

**Solución:**

Auditar y agregar focus ring a todos los elementos interactivos. Crear una clase utilitaria global:
```css
/* globals.css */
.focus-ring {
  focus-visible:outline-none;
  focus-visible:shadow-[var(--btn-focus-ring)];
}
```

Y aplicarla sistemáticamente:
```tsx
// En top-header.tsx — dropdown toggle
<button
  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
  className="flex items-center gap-2.5 px-3 py-1.5 focus-ring rounded-lg hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5"
>
```

---

### UX-A11Y-03 — Texto informativo por debajo de 10px en 4 componentes (🟡 MEDIO)

**Diagnóstico:**  
A pesar del audit previo (FX-04, FX-29), el código aún contiene instancias de texto funcional a tamaños ilegibles. El proyecto "hereda" tamaños mínimos que no cumplen WCAG 1.4.4 (Resize Text):

| Ubicación | Tamaño | Contenido |
|-----------|--------|-----------|
| `dashboard-nav.tsx:120` | 9px | Section headers nav |
| `dashboard-nav.tsx:111` | 9px | Tagline "Capital Governance" |
| `dolar-ticker.tsx:12` | 9px | Labels de cotizaciones |
| `top-header.tsx:406,490,493` | 10-11px | Labels de sección y notificaciones |

**Solución:**
```tsx
// Dashboard: elevar section headers de nav a 10px mínimo
<p className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium px-3 pb-0.5 pt-2">
  {group.section}
</p>

// Dolar ticker: 
<span className="text-[10px] uppercase font-bold text-[var(--text-tertiary)]">{label}</span>
```

---

## 8. Manejo de Errores y Estados Límite

### UX-ERR-01 — Error boundaries genéricos sin contexto (🟡 MEDIO)

**Diagnóstico:**  
`src/app/error.tsx` y `src/app/dashboard/error.tsx` son componentes de error boundary genéricos. No proveen información sobre qué falló, ni ofrecen acciones específicas de recuperación más allá de «Reintentar». Tampoco reportan el error a un servicio de monitoreo (solo `console.error`).

**Solución:**
```tsx
// dashboard/error.tsx — error boundary contextual
'use client'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Reportar a servicio de monitoreo
    console.error('[Dashboard Error]', {
      message: error.message,
      digest: error.digest,
      url: window.location.href,
    })
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
      <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mb-4 border border-red-500/20">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Error en el panel</h2>
      <p className="text-sm text-zinc-400 max-w-md mb-8">
        Ocurrió un problema al procesar tu portafolio. Esto puede deberse a un error temporal de conexión o a datos inconsistentes.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="px-6 py-3 bg-white text-black font-bold rounded-full text-sm hover:bg-zinc-200 transition-all"
        >
          Reintentar
        </button>
        <Link
          href="/dashboard"
          className="px-6 py-3 bg-transparent border border-white/20 text-white font-bold rounded-full text-sm hover:bg-white/5 transition-all"
        >
          Volver al inicio
        </Link>
      </div>
      {error.digest && (
        <p className="text-[10px] text-zinc-700 mt-6 font-mono">Código: {error.digest}</p>
      )}
    </div>
  )
}
```

---

### UX-ERR-02 — Sin límite de caracteres en inputs de texto libre (🟡 MEDIO)

**Diagnóstico:**  
Varios inputs de texto libre no tienen `maxLength`:
- `notes` en `add-transaction-form.tsx` (textarea/long text)
- `thesis_notes` en `ThesisInput` 
- Mensaje en formulario de contacto (`contact/page.tsx`)

Supabase tiene límites de columna (text: ~1GB, varchar: configurable), pero el frontend permite enviar cualquier longitud. Un usuario podría pegar un documento entero en «Notas» sin saber que truncará silenciosamente en la DB.

**Solución:**
```tsx
// Todos los inputs de texto libre deben tener maxLength + contador visual
<div className="relative">
  <textarea
    maxLength={500}
    value={notes}
    onChange={e => setNotes(e.target.value)}
    className="..."
  />
  <span className="absolute bottom-2 right-2 text-[9px] text-zinc-600 font-mono">
    {notes.length}/500
  </span>
</div>
```

---

### UX-ERR-03 — Sin confirmación destructiva en batch delete de transacciones (🟠 ALTO)

**Diagnóstico:**  
`transaction-delete-button.tsx` tiene confirmación para eliminar una transacción individual. Pero en el contexto batch (delete múltiple desde la lista de transacciones), no hay confirmación. Una mala operación puede eliminar decenas de registros sin recuperación.

**Solución:**
```tsx
// Para batch delete, implementar un modal de confirmación:
function BatchDeleteConfirmation({
  count,
  onConfirm,
  onCancel,
}: {
  count: number
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* overlay */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onCancel} />
      
      <div className="relative bg-[#121212] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-xl">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-white text-center mb-2">¿Eliminar {count} operaciones?</h3>
        <p className="text-sm text-zinc-400 text-center mb-6">
          Esta acción no se puede deshacer. Las posiciones y el ROI se verán afectados.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl bg-zinc-800 text-white font-bold text-sm hover:bg-zinc-700 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-400 transition-all"
          >
            Eliminar {count}
          </button>
        </div>
      </div>
    </div>
  )
}
```

---

## 9. Estados de Carga y Skeleton

### UX-SKEL-01 — Skeleton components implementados pero no conectados a vistas (🟡 MEDIO)

**Diagnóstico:**  
El sistema tiene un componente `Skeleton` en `src/components/ui/skeleton.tsx` con variantes específicas: `UnifiedStatsGridSkeleton`, `CoherenceRadarSkeleton`, `CurrencyPieSkeleton`. Estos skeletons están implementados y son visualmente correctos (scan-line shimmer). Sin embargo, **ninguna vista los usa**. Las páginas que cargan datos asíncronos no tienen estado de carga.

**Solución:**

Auditar cada vista del dashboard y conectar los skeletons:

```tsx
// En analytics/page.tsx — usar el skeleton correspondiente
export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

  useEffect(() => {
    fetchData().then(d => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <UnifiedStatsGridSkeleton />
        <div className="h-[400px] rounded-2xl bg-zinc-900/50 animate-pulse" />
      </div>
    )
  }

  return <AnalyticsContent data={data} />
}
```

---

## 10. Performance UX y Latencia Percibida

### UX-PERF-01 — SmartSearch sin debounce visible: el usuario escribe y no ve respuesta hasta 300ms (🟡 MEDIO)

**Diagnóstico:**  
`smart-search.tsx` y `quick-add-modal.tsx` usan `useDebounce(query, 300)`. Esto significa que cuando el usuario escribe, los resultados aparecen 300ms después de que deja de escribir. El feedback de búsqueda es correcto (ícono de search → spinner durante fetching). Pero no hay feedback inmediato de que «se está escribiendo» — el input no tiene animación de "active search" mientras se hace debounce.

**Solución:**
```tsx
// Agregar un indicador visual de "escribiendo" que aparezca inmediatamente
// y desaparezca cuando el fetching comienza:

const [isTyping, setIsTyping] = useState(false)

const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setSearchQuery(e.target.value)
  setIsTyping(true)
}

useEffect(() => {
  if (!debouncedQuery) {
    setIsTyping(false)
    return
  }
  setIsTyping(true)
  // ...fetch...
  .finally(() => setIsTyping(false))
}, [debouncedQuery])

// En el render:
{isTyping && !isSearching && (
  <div className="absolute right-3 top-1/2 -translate-y-1/2">
    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse" />
  </div>
)}
```

---

### UX-PERF-02 — WebSocket de precios reconecta sin notificación al usuario (🟡 MEDIO)

**Diagnóstico:**  
`price-context.tsx` maneja WebSocket de precios en vivo con reconexión automática (30s intervalo). Cuando la conexión se pierde y reconecta, no hay indicación visual para el usuario. Las posiciones quedan congeladas en el último precio conocido sin que el usuario sepa si los datos son actuales o stale.

**Solución:**
```tsx
// price-context.tsx — exponer estado de conexión
const [wsStatus, setWsStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected')

// En el WebSocket:
ws.onclose = () => {
  setWsStatus('disconnected')
  // Intentar reconexión
  setTimeout(connect, 30000)
  setWsStatus('reconnecting')
}
ws.onopen = () => setWsStatus('connected')

// En un componente de indicador:
function ConnectionIndicator({ status }: { status: string }) {
  if (status === 'connected') return null  // No mostrar si todo está bien
  
  return (
    <div className="fixed bottom-4 right-4 z-50 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[10px] text-amber-400 font-bold flex items-center gap-2">
      <div className={`w-1.5 h-1.5 rounded-full ${status === 'reconnecting' ? 'bg-amber-400 animate-pulse' : 'bg-red-400'}`} />
      {status === 'reconnecting' ? 'Reconectando...' : 'Desconectado'}
    </div>
  )
}
```

---

## 11. Mobile y Responsive

### UX-MOBILE-01 — Tabla de posiciones/transacciones no adaptada a < 768px (🔴 CRÍTICO)

**Diagnóstico:**  
`/dashboard/positions` y `/dashboard/transactions` usan layout de tabla HTML tradicional (`<table>`, `<tr>`, `<td>`). En viewports < 768px:
1. La tabla excede el ancho de la pantalla
2. No hay scroll horizontal indicado visualmente (sombra o hint)
3. Las columnas se comprimen hasta que el texto es ilegible
4. No hay alternativa responsive (cards)

**Solución:**

Implementar patrón de «responsive table → cards» para < 768px:

```tsx
// components/shared/responsive-table.tsx
function ResponsiveTable<T>({
  data,
  columns,
  renderCard,
  breakpoint = 768,
}: {
  data: T[]
  columns: Column<T>[]
  renderCard: (item: T) => React.ReactNode
  breakpoint?: number
}) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [breakpoint])

  if (isMobile) {
    return (
      <div className="space-y-3">
        <AnimatePresence>
          {data.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              {renderCard(item)}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto relative">
      {/* Indicador de scroll horizontal en desktop */}
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--app-bg)] to-transparent pointer-events-none" />
      <table className="w-full min-w-[600px]">
        {/* ... */}
      </table>
    </div>
  )
}
```

---

### UX-MOBILE-02 — Bottom padding insuficiente en dashboard mobile (🟡 MEDIO)

**Diagnóstico:**  
El dashboard en mobile no tiene padding inferior suficiente. Cuando el contenido se extiende más allá del viewport, el último elemento queda pegado al borde inferior de la pantalla. Esto es particularmente notable en las páginas de listado (positions, transactions) y en el formulario de operación.

**Solución:**
```css
/* Agregar padding inferior al main content en mobile */
/* dashboard/layout.tsx — en el contenedor de contenido: */
<div className="flex-1 p-4 md:p-[var(--space-8)] pb-[calc(var(--space-8)+40px)] space-y-[var(--space-8)]">
```

---

## 12. Estados del Sistema y Notificaciones

### UX-NOTIF-01 — AlertManager: sin feedback de activación/desactivación visual (🟡 MEDIO)

**Diagnóstico:**  
`alert-manager.tsx` es un headless engine que chequea precios y dispara notificaciones. Cuando una alerta se activa, usa Web Audio API + title flashing + toast. Pero no hay feedback visual en la UI de que una alerta está siendo monitoreada activamente (el usuario crea una alerta y no ve confirmación de que el sistema la está vigilando).

**Solución:**
```tsx
// En alerts-widget.tsx — agregar indicador de monitoreo activo
{alerts.filter(a => a.status === 'ACTIVE').length > 0 && (
  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
      {alerts.filter(a => a.status === 'ACTIVE').length} activa{alerts.filter(a => a.status === 'ACTIVE').length > 1 ? 's' : ''}
    </span>
  </div>
)}
```

---

## ✅ SECCIÓN DE CONFIRMACIÓN — SOLUCIONES APLICADAS

Las siguientes áreas fueron desbloqueadas vía confirmación del product owner. Se documenta la decisión de diseño y la solución arquitectónica correspondiente.

---

### Q1 — FLUJO DE LIQUIDACIÓN → Redirect a formulario pre-poblado ✅

**Decisión:**  
Al hacer clic en «Cerrar Posición», el sistema redirige al formulario de transacciones con los datos de la posición pre-poblados. No hay ejecución automática ni modal de preview.

**Solución:**

```tsx
// position-detail-panel.tsx — handler de "Cerrar Posición"
const handleClosePosition = () => {
  onClose()
  // Construir URL con query params para pre-poblar el formulario
  const params = new URLSearchParams({
    symbol: position.symbol,
    type: position.isShort ? 'BUY' : 'SELL', // Invertir: cerrar short = comprar, cerrar long = vender
    quantity: Math.abs(position.quantity).toString(),
  })
  router.push(`/dashboard/transactions/add?${params.toString()}`)
}
```

```tsx
// add-transaction-form.tsx — leer query params para pre-poblar
// Agregar al inicio del componente:
const searchParams = useSearchParams()

useEffect(() => {
  const symbolParam = searchParams.get('symbol')
  const typeParam = searchParams.get('type')
  const qtyParam = searchParams.get('quantity')
  
  if (symbolParam) setAssetSymbol(symbolParam)
  if (typeParam && ['BUY', 'SELL'].includes(typeParam)) setTxType(typeParam)
  if (qtyParam) setQty(qtyParam)
}, [])
```

---

### Q2 — EXPORT PDF → Reporte estructurado planificado ✅

**Decisión:**  
`html2canvas` es temporal. El PDF definitivo debe ser un reporte estructurado generado con `jspdf` + `jspdf-autotable`, con tabla de posiciones, métricas, y metadata.

**Solución:**

```tsx
// lib/pdf-generator.ts — nueva implementación estructurada

import jsPDF from 'jspdf'
import 'jspdf-autotable'

interface ReportData {
  portfolioName: string
  netWorth: number
  roi: number
  positions: Array<{
    symbol: string
    quantity: number
    avgPrice: number
    currentPrice: number
    pnl: number
    pnlPercent: number
  }>
  generatedAt: string
}

export async function generateStructuredPDF(data: ReportData) {
  const doc = new jsPDF({ format: 'a4', unit: 'mm' })
  
  // Header
  doc.setFontSize(18)
  doc.setTextColor(5, 5, 5)
  doc.text('PRAGMA.investments', 20, 20)
  doc.setFontSize(10)
  doc.setTextColor(113, 113, 122)
  doc.text(`Reporte de Portafolio · ${data.generatedAt}`, 20, 28)
  
  // Summary metrics
  doc.setFontSize(12)
  doc.setTextColor(255, 255, 255)
  doc.text(`Patrimonio Neto: $${data.netWorth.toLocaleString('en-US')}`, 20, 40)
  doc.text(`ROI: ${data.roi > 0 ? '+' : ''}${data.roi.toFixed(2)}%`, 20, 48)
  
  // Positions table
  ;(doc as any).autoTable({
    startY: 60,
    head: [['Símbolo', 'Cantidad', 'Precio Prom.', 'Precio Actual', 'P/L', 'P/L %']],
    body: data.positions.map(p => [
      p.symbol,
      p.quantity.toFixed(4),
      `$${p.avgPrice.toFixed(2)}`,
      `$${p.currentPrice.toFixed(2)}`,
      { content: `$${p.pnl.toFixed(2)}`, styles: { textColor: p.pnl >= 0 ? [52, 211, 153] : [248, 113, 113] } },
      { content: `${p.pnlPercent >= 0 ? '+' : ''}${p.pnlPercent.toFixed(2)}%`, styles: { textColor: p.pnlPercent >= 0 ? [52, 211, 153] : [248, 113, 113] } },
    ]),
    theme: 'grid',
    headStyles: { fillColor: [5, 5, 5], textColor: [255, 255, 255], fontStyle: 'bold' },
    bodyStyles: { fillColor: [20, 20, 22], textColor: [200, 200, 200] },
    alternateRowStyles: { fillColor: [15, 15, 17] },
  })
  
  return doc.output('blob')
}
```

Migrar `top-header.tsx` a esta nueva implementación, reemplazando `html2canvas`.

---

### Q3 — DASHMOCK → Demo interactivo planificado ✅

**Decisión:**  
`/dashmock` es un demo interactivo planificado para usuarios no registrados. Debe tener señalización visual clara.

**Solución:**

```tsx
// dashmock/layout.tsx — agregar banner de "entorno demo"
export default function DashmockLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Demo banner sticky */}
      <div className="sticky top-0 z-50 w-full bg-gradient-to-r from-emerald-950/80 via-zinc-950/80 to-emerald-950/80 border-b border-emerald-500/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
              Entorno de Demostración
            </span>
          </div>
          <Link
            href="/auth"
            className="text-[10px] font-bold text-zinc-400 hover:text-white underline underline-offset-2 transition-colors"
          >
            Crear cuenta gratuita →
          </Link>
        </div>
      </div>
      {children}
    </>
  )
}
```

Además, agregar un indicador persistente en el sidebar del dashmock:
```tsx
// En dashboard-nav.tsx (o su variante dashmock), cuando isMock === true:
{isMock && (
  <div className="mx-3 mt-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
    <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider text-center">
      Simulación
    </p>
  </div>
)}
```

---

### Q4 — ONBOARDING TOUR → Mantener driver.js, consolidar import ✅

**Decisión:**  
driver.js se mantiene como solución estable. Se consolida el import de CSS en un solo lugar para eliminar la duplicación.

**Solución:**

```tsx
// diagnostic-components.tsx — ELIMINAR línea 14:
// import 'driver.js/dist/driver.css'  →  BORRAR

// El CSS de driver.js se importa una sola vez en el componente de onboarding:
// onboarding-tour.tsx (ya lo tiene importado)
```

Verificar que `onboarding-tour.tsx` tenga el import:
```tsx
// onboarding-tour.tsx — si no existe, agregar:
import 'driver.js/dist/driver.css'
```

Si ambos componentes pueden montarse simultáneamente, usar dynamic import condicional:
```tsx
// En el layout del dashboard, importar el CSS una sola vez en el providers wrapper
// o en el root layout condicionalmente solo para rutas dashboard/admin.
```

---

### Q5 — PLANES DE PRICING → Multi-plan en desarrollo ✅

**Decisión:**  
Hay un modelo multi-plan (Free/PRO/Enterprise) en desarrollo. La columna Enterprise en pricing no es decorativa. La UI del dashboard debe prepararse para manejar flags de features por plan.

**Solución:**

```tsx
// types/subscription.ts — definir tipos de plan
export type SubscriptionTier = 'free' | 'pro' | 'enterprise'

export interface SubscriptionFeatures {
  maxPortfolios: number
  maxAlerts: number
  hasAnalytics: boolean
  hasDiagnostic: boolean
  hasExport: boolean
  hasBenchmark: boolean
  hasApiAccess: boolean
}

export const TIER_FEATURES: Record<SubscriptionTier, SubscriptionFeatures> = {
  free: {
    maxPortfolios: 1,
    maxAlerts: 3,
    hasAnalytics: false,
    hasDiagnostic: false,
    hasExport: false,
    hasBenchmark: false,
    hasApiAccess: false,
  },
  pro: {
    maxPortfolios: 5,
    maxAlerts: 15,
    hasAnalytics: true,
    hasDiagnostic: true,
    hasExport: true,
    hasBenchmark: true,
    hasApiAccess: false,
  },
  enterprise: {
    maxPortfolios: Infinity,
    maxAlerts: Infinity,
    hasAnalytics: true,
    hasDiagnostic: true,
    hasExport: true,
    hasBenchmark: true,
    hasApiAccess: true,
  },
}
```

```tsx
// components/dashboard/feature-gate.tsx — componente de feature flag
'use client'

import { useProfile } from '@/context/price-context'
import { TIER_FEATURES, SubscriptionTier } from '@/types/subscription'
import { UpgradePrompt } from './upgrade-prompt'

interface FeatureGateProps {
  feature: keyof SubscriptionFeatures
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function FeatureGate({ feature, children, fallback }: FeatureGateProps) {
  const { profile } = useProfile()
  const tier: SubscriptionTier = profile?.subscription_tier || 'free'
  const features = TIER_FEATURES[tier]
  
  if (features[feature]) return <>{children}</>
  
  return fallback || <UpgradePrompt feature={feature} />
}
```

```diff
// dashboard/layout.tsx — migrar de is_pro: boolean a subscription_tier: SubscriptionTier
// En el self-healing de profile al crear usuario:
- is_pro: false,
+ subscription_tier: 'free',
```

---

## ⛔ SECCIÓN DE PREGUNTAS PENDIENTES (RESUELTAS)

Todas las preguntas han sido respondidas. Las soluciones correspondientes están documentadas arriba.

---

## MATRIZ DE HALLAZGOS Y ACCIONES

| ID | Severidad | Área | Hallazgo | Solución propuesta |
|----|-----------|------|----------|-------------------|
| UX-IA-01 | 🔴 | IA/Nav | Ruptura modelo mental Marketing→Auth→Dashboard | DashboardTransitionGate + onboarding progresivo |
| UX-IA-02 | 🟠 | IA/Nav | Sin breadcrumbs en dashboard | Breadcrumbs dinámicos + fix de active state en sidebar |
| UX-IA-03 | 🟠 | IA/Nav | Admin Nav sin labels en mobile | Drawer con ícono + texto |
| UX-IA-04 | 🟡 | IA/Nav | Sin indicador global/all selector | Badge "GLOBAL" + tooltip |
| UX-AUTH-01 | 🟠 | Auth | Sin feedback post-login | Transition state con spinner |
| UX-AUTH-02 | 🟡 | Auth | Error page sin detección de código | Mapeo de errores + CTA contextual |
| UX-SHELL-01 | 🟠 | Shell | Flash blanco por variable CSS no hidratada | Fallback `bg-[#050505]` + `bg-[var(--app-bg)]` |
| UX-SHELL-02 | 🟡 | Shell | Scroll position perdido en sidebar | Preservar scrollTop en ref |
| UX-SHELL-03 | 🟡 | Shell | Dropdowns sin Escape key | Keydown handler global |
| UX-FORM-01 | 🔴 | Form | AddTransaction sin validación inline | Validación por campo + aria-invalid |
| UX-FORM-02 | 🟠 | Form | QuickAdd batch permite null price | Validación pre-submit + fallback |
| UX-FORM-03 | 🟡 | Form | Contact form sin componente Input | Migrar a Input + Button |
| UX-FORM-04 | 🟢 | Form | CSS muerto en option BOND | Limpiar clases |
| UX-DATA-01 | 🔴 | Data | 7 vistas sin empty states | DataBoundary wrapper |
| UX-DATA-02 | 🟠 | Data | CLS en gráficos Recharts | Skeleton + min-height |
| UX-DATA-03 | 🟡 | Data | SmartSearch sin error state | Estado de error + retry |
| UX-DATA-04 | 🟡 | Data | Export asimétrico sin feedback | Handler unificado con toast |
| UX-MICRO-01 | 🟡 | Micro | ToggleSwitch sin animación de datos | AnimatePresence en filtro |
| UX-MICRO-02 | 🟠 | Micro | LeakFinder/Diagnóstico sin progreso detallado | AnalysisProgress con etapas |
| UX-MICRO-03 | 🟠 | Micro | PrivacyMode inconsistente | Verificar FX-24 |
| UX-A11Y-01 | 🟠 | A11y | Sin skip-to-content | SkipToContent component |
| UX-A11Y-02 | 🟠 | A11y | Focus ring inconsistente | focus-ring utility class |
| UX-A11Y-03 | 🟡 | A11y | Texto < 10px funcional | Migrar a 10px mínimo |
| UX-ERR-01 | 🟡 | Error | Error boundaries genéricos | Error contextual + reporte |
| UX-ERR-02 | 🟡 | Error | Inputs sin maxLength | Contador + límite |
| UX-ERR-03 | 🟠 | Error | Batch delete sin confirmación | Modal de confirmación |
| UX-SKEL-01 | 🟡 | Loading | Skeletons sin conectar | DataBoundary con skeleton states |
| UX-PERF-01 | 🟡 | Perf | SmartSearch sin feedback de typing | Indicador "escribiendo" |
| UX-PERF-02 | 🟡 | Perf | WS reconexión silenciosa | ConnectionIndicator |
| UX-MOBILE-01 | 🔴 | Mobile | Tablas sin adaptación responsive | ResponsiveTable con card view |
| UX-MOBILE-02 | 🟡 | Mobile | Padding inferior insuficiente | pb extra en main content |
| UX-NOTIF-01 | 🟡 | Notif | AlertManager sin feedback de monitoreo | Active pulse indicator |

---

## TOTAL

- 🔴 CRÍTICO: 5
- 🟠 ALTO: 11
- 🟡 MEDIO: 13
- 🟢 BAJO: 1
- **TOTAL: 30 hallazgos**
- **BLOQUEADOS (Q1-Q5): ✅ RESUELTOS — 5 preguntas confirmadas, soluciones documentadas**

---

## PRÓXIMOS PASOS

1. **Fase 1 — Críticos (5 items)**: UX-FORM-01 (validación inline), UX-DATA-01 (empty states), UX-IA-01 (transición auth→dashboard), UX-MOBILE-01 (tablas responsive), UX-DATA-02 (CLS gráficos)
2. **Fase 2 — Alto (11 items)**: Accesibilidad (skip-to-content, focus ring), Privacy Mode consistente, progreso asíncrono, exportación estructurada, dashmock demo banner
3. **Fase 3 — Medio (13 items)**: Breadcrumbs, Escape key, skeletons, batch delete confirmación, WebSocket indicator, maxLength, SmartSearch error state
4. **Q4 driver.js**: Consolidar import de CSS (tarea inmediata, < 5 min)
