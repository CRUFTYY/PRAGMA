# Auditoría Exhaustiva de UI/UX - PRAGMA.investments

**Fecha:** 1 de Mayo de 2026
**Analista:** Antigravity (AI Principal QA/UX)
**Metodología:** Análisis profundo del código fuente (arquitectura de componentes, Tailwind CSS) y auditoría visual renderizada en navegador (`http://localhost:3000`), abarcando escenarios de escritorio, responsividad en dispositivos móviles y flujos de interacción clave.

---

## 1. Resumen Ejecutivo
La plataforma PRAGMA.investments exhibe una fundación técnica y estética de alto nivel, caracterizada por un diseño "dark mode" consistente, interfaces estilo "glassmorphism" y un sistema de componentes sólido. Sin embargo, al auditar en profundidad la totalidad de las rutas (Marketing, Dashboard, Analytics, Auth y Admin), emergen áreas de fricción crítica en la **escalabilidad responsiva**, la **accesibilidad tipográfica** y la **prevención de errores visuales (CLS y Empty States)**. Esta auditoría categoriza la experiencia de usuario en tres pilares (Inmersiva, Operativa y Analítica), proporcionando un diagnóstico sistémico y libre de sesgos personales para blindar la resiliencia operativa y minimizar la carga cognitiva del usuario.

## 2. Alcance
La revisión abarcó la estructura completa del proyecto en Next.js (App Router):
- **Experiencia Inmersiva/Marketing (`/`, `/pricing`, `/autor`, `/blog`, `/simulador`, `/valuacion`, etc.):** Propuesta de valor, adquisición y flujos de información pública.
- **Experiencia Operativa/Analítica (`/dashboard/*`):** Core de la aplicación, incluyendo `analytics`, `positions`, `transactions`, `heatmap`, `exposure`, `leak-finder`, `bonds`, y `diagnostic`.
- **Experiencia Administrativa (`/admin/*`):** Paneles de gestión, `users`, `payments`, y `components`.
- **Flujos de Autenticación (`/auth/*`):** Manejo de errores y callbacks (`auth-code-error`, `callback`).

## 3. Criterios de Severidad
- **🔴 Crítica:** Bloquea la operatividad del usuario, impide la lectura de datos financieros clave o genera fallos graves de Layout (ej. tablas inutilizables en móvil).
- **🟠 Alta:** Degrada significativamente la experiencia (fricción cognitiva severa), incumple normativas de accesibilidad (contraste/tamaño) o presenta Layout Shifts bruscos.
- **🟡 Media:** Inconsistencias visuales, falta de feedback en interacciones menores o problemas de espaciado que no rompen el flujo funcional.
- **🟢 Baja:** Oportunidades de pulido estético, refinamiento de animaciones o microcopys.

---

## 4. Hallazgos Transversales

1. **Accesibilidad y Legibilidad (Tipografía):** Numerosos textos de soporte (etiquetas en gráficos, subtítulos en cards, metadatos en sidebars) operan con tamaños de fuente inferiores al umbral de 12px (`text-[10px]`), lo que imposibilita la lectura, especialmente en contextos de alto contraste dinámico.
2. **Rendimiento Visual y Layout Shift (CLS):** La instanciación de librerías de gráficos sin dimensiones estáticas predefinidas (`width/height 0` en render inicial) provoca saltos visuales durante la hidratación de la página.
3. **Escalabilidad Móvil Restringida:** Si bien la plataforma responde a *breakpoints*, lo hace mediante compresión ("squishing") en lugar de transformación arquitectónica. Componentes complejos como tablas de transacciones y gráficos multidimensionales se vuelven inoperables en pantallas < 400px.
4. **Ausencia de Diseño Defensivo (Empty/Loading/Error States):** Las pantallas fuertemente dependientes de datos no cuentan con "Empty States" semánticos. Un array vacío no debe resultar en una pantalla en blanco; debe guiar al usuario hacia una acción correctiva.

---

## 5. Auditoría por Entorno y Endpoint

### A. Experiencia Inmersiva (Marketing & Landing)
- **`/` (Home):** Fricción visual en el componente del banner promocional principal ("Upgrade a PRO"), el cual presenta un *padding* insuficiente en dispositivos móviles, pegando el texto a los bordes de la pantalla y generando sensación de amontonamiento.
- **`/pricing`:** El despliegue de las tablas comparativas en dispositivos móviles resulta en una lista vertical excesivamente larga. Requiere un rediseño hacia un formato de *tabs* o *carrousel* horizontal con *snap* para facilitar la comparación de planes.

### B. Experiencia Operativa y Analítica (Dashboard)
- **`/dashboard/analytics`:** 
  - **Positivo:** La barra visual de "Rango 52W" es un excelente patrón de UX financiera.
  - **Hallazgo:** Los valores extremos (min/max) de dicha barra presentan un contraste muy bajo contra los fondos oscuros.
  - **Fricción Cognitiva:** La altísima densidad de información en la parte superior exige una jerarquía visual más agresiva (mayor diferenciación de peso de fuente entre la métrica principal y las secundarias).
- **`/dashboard/positions` & `/dashboard/transactions`:** 
  - **Hallazgo Crítico:** La visualización tabular tradicional exige *scroll* horizontal intensivo en móviles. A menudo no hay un indicador visual (sombra lateral o ícono) que sugiera que la tabla es deslizable, resultando en datos ocultos y bloqueo operativo.
- **`/dashboard/heatmap` & `/dashboard/exposure`:**
  - **Hallazgo:** En pantallas pequeñas, las etiquetas del *Treemap* o del "Radar de Coherencia" colapsan entre sí, volviendo el gráfico ilegible.
- **`/dashboard/leak-finder` & `/dashboard/diagnostic`:**
  - **Hallazgo:** Herramientas que implican análisis algorítmico carecen de *feedback* asíncrono detallado (ej. *Loading Spinners* con microcopy que explique "Analizando estructura...").

### C. Experiencia Administrativa (Admin)
- **`/admin`:** 
  - **Hallazgo:** El *navbar* superior depende exclusivamente de íconos abstractos (sin texto). Esto incrementa dramáticamente la fricción cognitiva para nuevos administradores.
  - **Accesibilidad:** El área táctil (*touch target*) de estos íconos es inferior al estándar de 44x44px recomendado para dispositivos táctiles.

### D. Autenticación (Auth)
- **`/auth/auth-code-error`:**
  - **Hallazgo:** El estado de error puede resultar un "callejón sin salida" (*dead-end*) si no provee botones de acción primarios (ej. "Volver a intentar", "Ir al Inicio", "Soporte Técnico") claros y amigables.

---

## 6. Matriz de Hallazgos y Acciones (Tabla)

| ID | Severidad | Área / Componente | Hallazgo / Problema | Impacto UX | Recomendación Técnica |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UX-01** | 🔴 Crítica | `positions`, `transactions` | Tablas de datos sin feedback visual de *scroll* o no adaptadas a móviles. | Bloqueo Operativo (pérdida de datos) | Aplicar patrón de "Tarjetas Expansibles" apiladas (`flex-col`) para `max-sm`, abandonando el layout de tabla estricta en móviles. |
| **UX-02** | 🔴 Crítica | Endpoints Analíticos | Falta de *Empty States* explícitos. Gráficos/listas vacíos o colapsados cuando la API no retorna data. | Confusión severa | Crear componente global `<DataPlaceholder>` con ilustración, título descriptivo y *Call-to-Action* ("Conectar Broker"). |
| **UX-03** | 🟠 Alta | Global (Tipografía) | Textos de etiquetas, tooltips y ejes de gráficos presentan tamaños inferiores a 12px. | Exclusión por accesibilidad | Auditar configuración de Tailwind (`text-xs` mínimo) y forzar un `min-font-size: 12px` en componentes de gráficos de terceros. |
| **UX-04** | 🟠 Alta | Gráficos (Dashboard) | Componentes de visualización inician con dimensiones 0x0 generando Cumulative Layout Shift (CLS). | Fricción Visual / Percepción de lentitud | Proveer dimensiones fijas vía contenedores envolventes (`aspect-ratio`) o inyectar `<Skeleton>` estáticos durante el renderizado del lado del cliente. |
| **UX-05** | 🟠 Alta | Admin & Mobile nav | Áreas táctiles pequeñas (<44px) e íconos administrativos carentes de etiquetas o tooltips. | Fricción Cognitiva y Errores de navegación | Expandir área de padding en `<button>`/`<Link>`. Incorporar `<Tooltip>` global en navegación administrativa. |
| **UX-06** | 🟡 Media | `/dashboard/analytics` | Valores extremos del "52W Range" con contraste de color insuficiente (No supera WCAG AA). | Dificultad de lectura | Ajustar la paleta de colores (textos neutrales) a un gris más brillante (`text-zinc-300` o `zinc-400`). |
| **UX-07** | 🟡 Media | `/dashboard/heatmap` | Textos superpuestos y colapsados en el Radar de Coherencia en viewports móviles. | Inutilidad Analítica temporal | Ocultar etiquetas numéricas en `<sm`, dependiendo de interacciones táctiles (tooltips/popovers) para revelar el dato preciso. |
| **UX-08** | 🟢 Baja | `/` (Home) | Banner promocional sin suficiente espacio de respiro (*padding* interno) en móviles. | Sensación de amontonamiento (Estética) | Aumentar el `px-` y `py-` del contenedor y reducir sutilmente el `text-` base en el breakpoint base. |

---

## 7. Backlog Recomendado por Fases

### Fase 1: Resiliencia y Accesibilidad (Inmediato - Corrección de Bugs UX)
*Objetivo: Erradicar errores que bloquean operaciones, confunden al usuario o fallan auditorías WCAG básicas.*
- Implementar el componente maestro de *Empty States* y conectarlo en `exposure`, `heatmap`, `analytics`.
- Corregir el *Cumulative Layout Shift* asignando contenedores restrictivos y esqueletos a todos los gráficos de Recharts/Chart.js.
- Elevar toda la tipografía sub-12px a un tamaño legible y arreglar el contraste en el 52W Range.

### Fase 2: Rediseño Móvil Operativo (Corto Plazo - Adaptabilidad Estructural)
*Objetivo: Transformar la app de "responsive por compresión" a "adaptativa inteligente".*
- Reconstruir la tabla de `/dashboard/transactions` a una vista de "Cards" en dispositivos móviles.
- Expandir *touch targets* en la cabecera de `/admin` e integrar etiquetas descriptivas (tooltips).
- Optimizar el "Radar de Coherencia" para colapsar información secundaria en pantallas pequeñas, requiriendo tap para expandir.

### Fase 3: Experiencia "Premium" y Reducción de Fricción Cognitiva (Mediano Plazo)
*Objetivo: Subir el estándar de la plataforma al nivel de las mejores interfaces fintech internacionales.*
- Integrar visualizadores modulares de carga (Spinners contextuales) para endpoints de cómputo intensivo (`/diagnostic`, `/leak-finder`).
- Refactorizar las comparativas de `pricing` para una experiencia móvil basada en deslizamiento (swipe).
- Revisar y perfeccionar los *microcopys* de todos los flujos de error (`/auth/auth-code-error`).

---

## 8. Conclusión / Resultado Esperado
La auditoría revela que el repositorio de PRAGMA no necesita un cambio de branding ni una reinvención estética; el diseño actual transmite lujo y autoridad. **El desafío central radica en la adaptabilidad orgánica a nivel microscópico** (manejo de datos ausentes y escalamiento en móviles).

Al ejecutar este backlog, el resultado esperado será una plataforma de "integración impecable" (matemáticamente a prueba de balas a nivel UI). La eliminación de la fricción cognitiva y visual no solo reducirá el rebote en la capa Inmersiva, sino que convertirá la capa Operativa en un ecosistema en el cual los usuarios podrán confiar la gestión de su portafolio sin dudar del estado o la legibilidad de su información.
