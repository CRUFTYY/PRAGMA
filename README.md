# PRAGMA

### Gobernanza de Capital Sistémica
**Inteligencia Narrativa sobre tu Dinero.**

![PRAGMA Banner](/path/to/banner.png) *<!-- Insertar Banner Aquí -->*

---

## Introducción

**PRAGMA** no es solo un tracker de portafolios. Es un sistema integral de gobernanza de capital diseñado para inversores que buscan alinear su ejecución financiera con una tesis lógica y estructurada.

En un mercado saturado de ruido y volatilidad, PRAGMA actúa como un **filtro de racionalidad**:
- **Centraliza** la visión financiera (Cripto, Acciones, Liquidez).
- **Audita** decisiones de inversión (Registro de Tesis vs. Apuestas).
- **Calcula** la deriva de portafolio (Desviación del plan original).
- **Simula** escenarios futuros (Devaluación, Inflación, Escenarios Hipotéticos).

---

## Características Principales

### Dashboard Unificado
Visualización en tiempo real del patrimonio neto consolidado. Integración con cotizaciones de mercado (Dólar Blue, MEP, CCL, Cripto) y cálculo automático de PnL global.

### Registro de Tesis
Funcionalidad que exige justificar cada operación. PRAGMA insta a documentar la lógica detrás de cada movimiento de compra o venta, diferenciando inversiones fundamentadas de la especulación pura.

### Simulador de Escenarios
Herramienta de proyección financiera. Permite simular el impacto en el patrimonio real y nominal ante variaciones en el tipo de cambio o tasas de inflación mediante controles interactivos.

### Soporte Multimoneda Inteligente
Manejo nativo de **USD** y **ARS** con conversiones dinámicas basadas en tipos de cambio reales de mercado.

### Privacidad y Seguridad
Enfoque en la soberanía de datos. Incluye modos de privacidad para ocultar saldos sensibles y autenticación segura mediante Google Auth.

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

## Autor

**Elías Mateo · CRUFTY**

---

> *"El mercado es un mecanismo para transferir dinero del impaciente al paciente."* - Warren Buffett
