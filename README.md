# PRAGMA

### Gobernanza de Capital Sistémica
**Inteligencia Narrativa sobre tu Dinero.**

<div align="center">
  <img src="public/logo.svg" alt="PRAGMA Logo" width="200" />
</div>

---

## Introducción

**PRAGMA** no es solo un tracker de portafolios. Es un sistema integral de gobernanza de capital diseñado para inversores que buscan alinear su ejecución financiera con una tesis lógica y estructurada.

En un mercado saturado de ruido y volatilidad, PRAGMA actúa como un **filtro de racionalidad**:
- **Centraliza** la visión financiera (Cripto, Acciones, Liquidez).
- **Audita** decisiones de inversión (Registro de Tesis vs. Apuestas).
- **Calcula** la deriva de portafolio (Desviación del plan original).
- **Simula** escenarios futuros (Devaluación, Inflación, Escenarios Hipotéticos).

> **Documentación Completa:** Para ver el detalle técnico y funcional del proyecto, consulta el [Product Requirements Document (PRD)](./PRD.md).
> 
> **Fuentes de Datos:** Para conocer el origen y la actualización de la información financiera (Dólares, Inflación, Cedears, etc.), consulta las [Fuentes de Datos](./fuentes_de_datos.md).
> 
> **Métricas Financieras:** Para entender cómo se calculan el Alpha, Sharpe Ratio, Volatilidad y Drawdown, consulta la [Guía de Métricas](./METRICS_GUIDE.md).

---

## Características Principales

### Dashboard Unificado (The Cockpit)
Centro de control con **Net Worth Global** consolidado. Soporte multimoneda (USD/ARS), tickers en vivo (Dólar Blue, MEP, Crypto) y gráficos de distribución de activos en tiempo real.

### Bitácora de Tesis
La funcionalidad estrella. Cada transacción exige una **justificación lógica**. PRAGMA audita tus decisiones: ¿Fue inversión a largo plazo o especulación? Aprendé de tus aciertos y errores con un diario de trading integrado.

### Simulador de Escenarios (Sandbox)
Herramienta de proyección financiera con **Stress Tests**. Simulá variaciones macroeconómicas (ej: subida del dólar + caída de BTC) y visualizá el impacto en tu patrimonio antes de que suceda.

### Soporte Multimoneda Inteligente
Manejo nativo de **USD** y **ARS** con conversiones dinámicas basadas en tipos de cambio reales de mercado.

### Privacidad y Seguridad
**Trust but Verify.** No requiere conectar cuentas bancarias. Vos controlas los datos de entrada, el sistema los valora. Seguridad RLS (Row Level Security) para garantizar que solo vos ves tus datos.

---

## Stack Tecnológico

El proyecto está construido sobre una arquitectura moderna, robusta y escalable:

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router, Server Components).
- **Lenguaje**: [TypeScript](https://www.typescriptlang.org/) para tipado estático estricto.
- **Base de Datos**: [Supabase](https://supabase.com/) (PostgreSQL) con Row Level Security (RLS).
- **ORM**: [Prisma](https://www.prisma.io/) para gestión de esquema y consultas tipadas.
- **Estilos**: [Tailwind CSS](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/).
- **Animaciones**: `framer-motion` y `tailwindcss-animate`.
- **Iconos**: `lucide-react`.

---

## Estructura del Proyecto

Vista general de la arquitectura de la aplicación:

```bash
PRAGMA/
├── prisma/                 # Esquema y migraciones de base de datos
│   └── schema.prisma       # Definición de modelos (Portfolio, Transaction, Asset, etc.)
├── public/                 # Archivos estáticos
├── src/
│   ├── app/                # Next.js App Router (Rutas y Páginas)
│   │   ├── (marketing)/    # Rutas de marketing (Landing page)
│   │   ├── api/            # API Endpoints
│   │   ├── auth/           # Rutas de autenticación
│   │   ├── dashboard/      # Panel principal (protegido)
│   │   │   ├── portfolios/ # Gestión de portafolios
│   │   │   └── transactions/ # Gestión de transacciones
│   │   ├── globals.css     # Estilos globales
│   │   └── layout.tsx      # Layout raíz y metadata
│   ├── components/         # Componentes React reutilizables
│   │   ├── dashboard/      # Widgets específicos del dashboard
│   │   ├── ui/             # Componentes base de UI
│   │   ├── auth-button.tsx # Componente de autenticación
│   │   └── footer.tsx      # Componente de pie de página global
│   ├── context/            # Contextos de React (Precios, Simulación)
│   ├── hooks/              # Hooks personalizados
│   ├── lib/                # Utilidades y lógica de negocio
│   │   ├── database.types.ts # Definiciones de tipos de base de datos
│   │   ├── finance.ts      # Lógica financiera (Cálculos PnL, ROI)
│   │   └── supabase.ts     # Cliente Supabase
│   ├── types/              # Definiciones de tipos TypeScript globales
│   └── middleware.ts       # Middleware de seguridad y rutas
├── .env.local              # Variables de entorno
├── next.config.mjs         # Configuración de Next.js
├── package.json            # Dependencias y scripts
└── tsconfig.json           # Configuración de TypeScript
```

---

## Comenzando

### Prerrequisitos
- Node.js 18+
- npm o pnpm
- Cuenta en Supabase

### Instalación

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/tu-usuario/pragma.git
    cd pragma
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    # o
    pnpm install
    ```

3.  **Configurar variables de entorno:**
    Crea un archivo `.env.local` en la raíz del proyecto y configura las credenciales necesarias:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
    ```

4.  **Sincronizar base de datos:**
    ```bash
    npx prisma db push
    ```

5.  **Ejecutar el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

---

## Roadmap

### Fase 1: MVP (Estado Actual)
- [x] Landing Page.
- [x] Auth básico.
- [ ] CRUD de Activos manual.
- [ ] Dashboard estático.

### Fase 2: Conectividad
- [ ] Integración real de APIs de precios (Live market data).
- [ ] Cálculo de PnL automático.

### Fase 3: Intelligence
- [ ] Módulo de Tesis y Journaling.
- [ ] Simulador de escenarios macroeconómicos.
- [ ] Alertas de precio vía Email/Telegram.

---

## Autor

**Elías Mateo · CRUFTY**

---

> *"El mercado es un mecanismo para transferir dinero del impaciente al paciente."* - Warren Buffett
