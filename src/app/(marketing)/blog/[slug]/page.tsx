import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AmbientGlow } from '@/components/ui/ambient-glow'

type Props = { params: Promise<{ slug: string }> }

// ─── Content block types ───────────────────────────────────────────────────────
type Block =
    | { t: 'h2'; text: string }
    | { t: 'h3'; text: string }
    | { t: 'p'; html: string }
    | { t: 'ul'; items: string[] }
    | { t: 'callout'; title: string; body: string; cta?: { href: string; label: string } }
    | { t: 'table'; headers: string[]; rows: string[][] }
    | { t: 'formula'; formula: string; description: string }
    | { t: 'warning'; text: string }
    | { t: 'faq'; items: Array<{ q: string; a: string }> }

type Post = {
    title: string
    description: string
    keywords: string[]
    date: string
    dateISO: string
    category: string
    subtitle: string
    accentColor: string
    blocks: Block[]
}

// ─── Post data ─────────────────────────────────────────────────────────────────
export const posts: Record<string, Post> = {

    'por-que-inversores-pierden-sin-gobernanza': {
        title: 'Por qué el 90% de los inversores pierde dinero sin Gobernanza de Capital',
        description: 'La diferencia entre apostar e invertir radica en la trazabilidad de tus decisiones. Aprende a aplicar gobernanza de capital sistémica y auditoría de portafolio para evitar pérdidas patrimoniales.',
        keywords: ['gobernanza de capital', 'auditoría de portafolio', 'tracker de portafolio', 'tesis de inversión', 'riesgo sistémico', 'máximo drawdown', 'inversiones argentina', 'gestión patrimonial', 'inteligencia narrativa'],
        date: '27 Feb 2026',
        dateISO: '2026-02-27T00:00:00Z',
        category: 'Estrategia',
        accentColor: 'emerald',
        subtitle: 'La diferencia entre apostar e invertir radica en la trazabilidad de tus decisiones. Aprende a aplicar auditoría sistémica a tu portafolio.',
        blocks: [
            { t: 'h2', text: 'La Ilusión del Tracker de Portafolio Tradicional' },
            { t: 'p', html: 'La mayoría de los inversores utiliza <a href="/comparativas/por-que-excel-no-alcanza" title="Por qué Excel no alcanza para invertir">hojas de cálculo</a> o <em><a href="/comparativas" title="Comparativas de software financiero">trackers de portafolio</a></em> que solo responden a la pregunta: <strong>"¿Cuánto dinero tengo hoy?"</strong>. Esta métrica, aunque útil, es extremadamente engañosa.' },
            { t: 'p', html: 'El problema de medir el éxito financiero en base a la foto del día es que oculta el <a href="/herramientas/calculadora-riesgo-portafolio" title="Calculadora de riesgo de portafolio gratis"><strong>riesgo sistémico subyacente</strong></a>. Un portafolio que sube un 20% anual asumiendo un riesgo catastrófico —concentración en un solo activo volátil, por ejemplo— no es una buena inversión: es una bomba de tiempo con temporizador desconocido.' },
            { t: 'h2', text: '¿Qué es la Gobernanza de Capital Sistémica?' },
            { t: 'p', html: 'La <strong>gobernanza de capital</strong> es el acto de someter cada decisión de inversión a un proceso de auditoría lógica y cuantitativa. No se trata solo de registrar compras y ventas, sino de vincular esas acciones a una <strong>tesis de inversión</strong> verificable y en lenguaje propio.' },
            { t: 'ul', items: [
                '<strong>Trazabilidad:</strong> poder justificar <em>por qué</em> se tomó una decisión seis meses atrás, con el contexto del momento.',
                '<strong>Simulación de Escenarios:</strong> medir la <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown">resiliencia del portafolio</a> ante eventos adversos (ej. ¿qué pasa si el <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">Dólar MEP o CCL</a> se mueve un 30% o Bitcoin cae a la mitad?).',
                '<strong>Unidad de Cuenta Dinámica:</strong> medir el patrimonio no solo en pesos o dólares, sino en poder adquisitivo real según el objetivo financiero personal.',
            ]},
            { t: 'h2', text: 'El Problema del Ego Financiero' },
            { t: 'p', html: '<a href="/comparativas/por-que-excel-no-alcanza" title="Por qué Excel no alcanza para invertir">Las hojas de cálculo</a> y la mayoría de los <a href="/comparativas" title="Comparativas de trackers financieros">trackers</a> no te protegen de tu peor enemigo como inversor: vos mismo. Estudios de finanzas conductuales —como los de Daniel Kahneman y Amos Tversky— demuestran sistemáticamente que los inversores sobre-ponderan ganancias recientes (<em>recency bias</em>), atribuyen aciertos a habilidad y errores a mala suerte, y evitan cerrar posiciones perdedoras para no confirmar el error (<em>disposition effect</em>).' },
            { t: 'p', html: 'Una <strong>Bitácora de Tesis</strong> obliga a escribir el razonamiento <em>antes</em> de ejecutar la operación. Esto crea un registro histórico que elimina la narrativa retrospectiva: no podés reescribir la historia de por qué compraste algo si la tesis original está fechada y guardada.' },
            { t: 'callout', title: 'La Solución de PRAGMA.investments', body: 'PRAGMA.investments integra un motor de precios en tiempo real con un Simulador de Escenarios y una Bitácora de Tesis obligatoria, transformando datos crudos en inteligencia accionable. No podés completar una transacción sin antes documentar tu razonamiento.', cta: { href: '/pricing', label: 'Ver planes disponibles' } },
            { t: 'faq', items: [
                { q: '¿PRAGMA.investments reemplaza a un asesor financiero?', a: 'No. PRAGMA.investments es una herramienta de análisis, visualización y auditoría de decisiones. No emite recomendaciones de compra/venta ni actúa como asesor regulado. Las decisiones de inversión son exclusivamente tuyas. Para asesoramiento personalizado, consultá a un agente de Liquidación y Compensación (ALyC) o un asesor financiero matriculado.' },
                { q: '¿Qué diferencia hay entre un tracker de portafolio y una plataforma de gobernanza?', a: 'Un tracker te dice cuánto tenés y cómo cambió el valor. Una plataforma de gobernanza te exige documentar por qué compraste cada activo, simular escenarios adversos, medir el riesgo real y auditar si tus decisiones son coherentes con tu estrategia. Es la diferencia entre mirar el tablero y pilotar el avión.' },
                { q: '¿Cuánto tiempo lleva implementar un sistema de gobernanza de capital?', a: 'Con PRAGMA.investments, el proceso inicial lleva entre 30 y 90 minutos: cargás tus posiciones actuales y escribís la tesis de cada una. La gobernanza no es un setup único sino un hábito: dedicar 15-20 minutos semanales a revisar tu Bitácora de Tesis es suficiente para la mayoría de los inversores.' },
            ] },
        ],
    },

    'como-calcular-maximum-drawdown': {
        title: 'Qué es el Maximum Drawdown y Cómo Calcularlo para tu Portafolio',
        description: 'El Maximum Drawdown (MDD) mide la peor caída histórica de un portafolio desde un pico hasta un valle. Aprende a calcularlo, interpretarlo y usarlo para evaluar el riesgo real de tus inversiones.',
        keywords: ['maximum drawdown', 'qué es maximum drawdown', 'cómo calcular drawdown portafolio', 'drawdown máximo inversiones', 'riesgo portafolio argentina', 'métricas de riesgo inversión', 'calmar ratio', 'caída máxima portafolio'],
        date: '10 Mar 2026',
        dateISO: '2026-03-10T00:00:00Z',
        category: 'Métricas de Riesgo',
        accentColor: 'orange',
        subtitle: 'El Maximum Drawdown es una de las métricas de riesgo más reveladoras que existen. Te dice cuánto podés perder en el peor momento, no en el momento promedio.',
        blocks: [
            { t: 'h2', text: 'Definición: ¿Qué es el Maximum Drawdown?' },
            { t: 'p', html: 'El <strong>Maximum Drawdown (MDD)</strong> mide la caída porcentual máxima que sufrió un portafolio entre su punto más alto (pico) y el punto más bajo subsiguiente (valle), antes de recuperar un nuevo máximo. Es una medida de <em>pérdida realizada</em>, no de volatilidad potencial.' },
            { t: 'formula', formula: 'MDD = (Valor en Valle − Valor en Pico) / Valor en Pico × 100', description: 'Siempre resulta en un número negativo o cero. Un MDD de −40% significa que el portafolio cayó 40% desde su punto más alto antes de recuperarse.' },
            { t: 'h2', text: 'Ejemplo de Cálculo Paso a Paso' },
            { t: 'p', html: 'Supongamos un portafolio con el siguiente historial de valoración:' },
            { t: 'table', headers: ['Mes', 'Valor del Portafolio', 'Evento'], rows: [
                ['Enero', '$100.000', 'Valor inicial'],
                ['Abril', '$140.000', 'Pico máximo'],
                ['Agosto', '$75.600', 'Valle mínimo'],
                ['Diciembre', '$120.000', 'Recuperación parcial'],
            ]},
            { t: 'p', html: 'Aplicando la fórmula: <strong>MDD = ($75.600 − $140.000) / $140.000 × 100 = −46,0%</strong>. A pesar de que el portafolio creció desde $100.000 hasta $120.000 a fin de año (+20%), sufrió una caída máxima de 46% desde su pico. Eso no aparece en el rendimiento anual.' },
            { t: 'h2', text: 'La Asimetría de la Recuperación: El Dato que Cambia Todo' },
            { t: 'p', html: 'Una de las realidades más contraintuitivas de las finanzas es la <strong>asimetría entre pérdida y recuperación</strong>. Para recuperar una pérdida del X%, se necesita una ganancia mayor al X%:' },
            { t: 'table', headers: ['Pérdida (MDD)', 'Ganancia necesaria para recuperar'], rows: [
                ['−10%', '+11,1%'],
                ['−20%', '+25,0%'],
                ['−33%', '+50,0%'],
                ['−40%', '+66,7%'],
                ['−50%', '+100,0%'],
                ['−75%', '+300,0%'],
            ]},
            { t: 'p', html: 'Esto significa que un portafolio que cae un 50% necesita <em>duplicarse</em> para volver al punto original. El MDD revela el costo oculto de asumir demasiado riesgo.' },
            { t: 'h2', text: 'MDD vs. Volatilidad: No Son la Misma Métrica' },
            { t: 'p', html: 'La <strong>volatilidad</strong> (desviación estándar de los retornos) mide cuánto fluctúa un activo en promedio. El MDD mide el peor escenario <em>que efectivamente ocurrió</em> en un período histórico. Son medidas complementarias, no equivalentes. Incorporar ambas en un sistema de <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Por qué el 90% de los inversores pierde sin gobernanza">gobernanza de capital</a> es lo que distingue a un inversor sistemático de uno que opera por intuición.' },
            { t: 'ul', items: [
                'Un activo puede tener <strong>baja volatilidad y alto MDD</strong>: fue estable durante años y luego colapsó abruptamente.',
                'Un activo puede tener <strong>alta volatilidad y bajo MDD</strong>: oscila mucho pero siempre cerca de un piso que recupera rápido.',
                'El <strong>Calmar Ratio</strong> combina ambas perspectivas: es el retorno anualizado dividido por el valor absoluto del MDD. A mayor Calmar Ratio, mejor retorno por unidad de riesgo extremo asumido.',
            ]},
            { t: 'h2', text: 'Maximum Drawdown en el Contexto Argentino' },
            { t: 'p', html: 'Para el <a href="/blog/cedears-guia-completa-2026" title="CEDEARs: guía completa para el inversor argentino">inversor argentino</a>, la moneda de medición del MDD es crítica. Un portafolio medido en pesos puede mostrar un MDD moderado mientras que, en dólares, la caída fue devastadora (o viceversa). Las devaluaciones bruscas del peso —como la de 2018 o las correcciones post-PASO— generan MDDs en USD que no se ven en la curva en pesos.' },
            { t: 'p', html: 'PRAGMA.investments calcula el MDD de tu portafolio en la moneda de tu elección: ARS, USD oficial, <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">Dólar MEP o Dólar CCL</a>. La diferencia entre estas curvas suele revelar riesgos que de otro modo quedarían ocultos.' },
            { t: 'callout', title: 'Calculá el MDD de tu portafolio ahora', body: 'Usá nuestra calculadora gratuita de riesgo de portafolio para estimar el Maximum Drawdown potencial de tu cartera actual ante diferentes escenarios de mercado. No necesitás crear una cuenta.', cta: { href: '/herramientas/calculadora-riesgo-portafolio', label: 'Calcular Maximum Drawdown gratis' } },
            { t: 'faq', items: [
                { q: '¿Cuál es un Maximum Drawdown aceptable para un portafolio?', a: 'Depende del perfil de riesgo. Portafolios conservadores apuntan a un MDD máximo del 10-15%; moderados del 20-30%; agresivos pueden tolerar hasta 50% si el horizonte es largo. El S&P 500 históricamente ha tenido MDDs superiores al 50% en crisis como 2000 y 2008.' },
                { q: '¿Cómo se diferencia el Maximum Drawdown del Value at Risk (VaR)?', a: 'El MDD mide la peor caída histórica real que ocurrió. El VaR es una medida probabilística: estima cuánto podés perder en un período dado con cierto nivel de confianza (ej. "hay 95% de probabilidad de no perder más del X% en 1 día"). El MDD es retrospectivo; el VaR es prospectivo.' },
                { q: '¿El Maximum Drawdown se aplica solo a criptomonedas?', a: 'No. El MDD es una métrica universal aplicable a cualquier activo: acciones, bonos, fondos, CEDEARs, cripto. Bitcoin históricamente ha tenido MDDs superiores al 80%, mientras que un bono del tesoro americano puede tener MDDs menores al 5%.' },
            ] },
        ],
    },

    'cedears-guia-completa-2026': {
        title: 'CEDEARs: Qué Son, Cómo Funcionan y Cómo Invertir (Guía 2026)',
        description: 'Guía completa sobre CEDEARs: qué son, cómo se calcula su precio, qué empresas están disponibles, ventajas, riesgos, tratamiento impositivo y cómo usarlos para acceder al Dólar MEP.',
        keywords: ['cedear qué es', 'cómo invertir en cedears', 'cedear argentina 2026', 'precio cedear cómo se calcula', 'cedear acciones extranjeras', 'cedear spy qqq', 'dólar mep cedears', 'invertir en acciones usa desde argentina'],
        date: '15 Mar 2026',
        dateISO: '2026-03-15T00:00:00Z',
        category: 'Mercado Argentino',
        accentColor: 'blue',
        subtitle: 'Los CEDEARs te permiten invertir en acciones de Apple, Amazon, el S&P 500 y cientos de activos globales desde una cuenta en pesos en Argentina. Esta es la guía que nadie te da completa.',
        blocks: [
            { t: 'h2', text: '¿Qué es un CEDEAR?' },
            { t: 'p', html: 'CEDEAR es el acrónimo de <strong>Certificado de Depósito Argentino</strong>. Son valores negociables que representan acciones de empresas extranjeras (o partes de ellas), depositadas en custodia en el exterior y con contraparte negociable en la Bolsa y Mercados Argentinos (<strong>BYMA</strong>) en pesos argentinos.' },
            { t: 'p', html: 'En términos simples: cuando comprás un CEDEAR de Apple en tu broker argentino, estás comprando en pesos un título que tiene como respaldo una fracción de una acción de Apple custodiada en el exterior. La Comisión Nacional de Valores (CNV) regula su emisión y cotización en Argentina.' },
            { t: 'h2', text: '¿Cómo se Calcula el Precio de un CEDEAR?' },
            { t: 'p', html: 'El precio teórico de un CEDEAR en pesos se calcula de la siguiente manera:' },
            { t: 'formula', formula: 'Precio ARS ≈ (Precio USD del subyacente / Ratio de conversión) × Tipo de cambio implícito', description: 'El "tipo de cambio implícito" es el que surge del precio de mercado del CEDEAR: a qué tipo de cambio USD/ARS está cotizando ese título en ese momento. Se diferencia del dólar oficial y suele aproximarse al CCL.' },
            { t: 'p', html: 'El <strong>ratio de conversión</strong> es la cantidad de acciones extranjeras que representa un CEDEAR. Este ratio varía por empresa y puede cambiar si la empresa hace un split de acciones. No todos los CEDEARs son 1:1 con la acción subyacente.' },
            { t: 'h2', text: '¿Qué Activos Tienen CEDEARs en Argentina?' },
            { t: 'p', html: 'La CNV autoriza la emisión de CEDEARs sobre activos extranjeros. La lista incluye acciones individuales y ETFs. Algunos de los más operados históricamente son:' },
            { t: 'ul', items: [
                '<strong>Acciones tecnológicas:</strong> Apple (AAPL), Microsoft (MSFT), Amazon (AMZN), Alphabet/Google (GOOGL), Meta (META), NVIDIA (NVDA), Tesla (TSLA).',
                '<strong>Acciones de consumo y finanzas:</strong> Coca-Cola (KO), JP Morgan (JPM), Berkshire Hathaway (BRK.B), Walt Disney (DIS).',
                '<strong>ETFs:</strong> SPDR S&P 500 ETF (SPY), Invesco QQQ Trust (QQQ) — que replican índices completos.',
            ]},
            { t: 'p', html: 'La lista oficial y actualizada de CEDEARs autorizados se puede consultar en el sitio de la CNV o en los brokers habilitados.' },
            { t: 'h2', text: 'Ventajas de Invertir en CEDEARs' },
            { t: 'ul', items: [
                '<strong>Cobertura cambiaria natural:</strong> si el peso se devalúa, el precio del CEDEAR en ARS sube proporcionalmente (asumiendo que el <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown y cómo calcularlo">subyacente en USD no cae</a>).',
                '<strong>Sin restricciones del BCRA:</strong> no requieren ingresar al Mercado Único y Libre de Cambios (MULC), a diferencia de la compra de dólares oficiales.',
                '<strong>Liquidez:</strong> se operan en horario bursátil exactamente igual que las acciones locales.',
                '<strong>Diversificación global:</strong> acceso a las principales empresas del mundo sin necesidad de abrir una cuenta en el exterior.',
                '<strong>Fraccionamiento:</strong> los ratios permiten acceder a acciones caras (como Berkshire A) por montos accesibles.',
            ]},
            { t: 'h2', text: 'Riesgos de los CEDEARs que Debes Conocer' },
            { t: 'ul', items: [
                '<strong>Riesgo del subyacente:</strong> si la acción de Apple cae un 30% en USD, tu CEDEAR cae en <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown y cómo calcularlo">el mismo porcentaje en USD</a> (aunque en pesos puede que no baje tanto si el peso se devalúa simultáneamente).',
                '<strong>Brecha entre precio de mercado y valor teórico:</strong> en momentos de pánico o restricciones, los CEDEARs pueden operar con una prima o descuento respecto al precio teórico calculado con CCL.',
                '<strong>Riesgo de custodia:</strong> en situaciones excepcionales de crisis sistémica, podría haber dificultades en la cadena de custodia. Históricamente esto no ha ocurrido en Argentina con los CEDEARs, pero es un riesgo teórico.',
                '<strong>Riesgo regulatorio:</strong> la CNV puede modificar las condiciones de emisión o negociación.',
            ]},
            { t: 'h2', text: 'CEDEARs y el Dólar MEP: Cómo Funciona el "Parking"' },
            { t: 'p', html: 'Una de las funcionalidades más utilizadas de los CEDEARs es la posibilidad de acceder al <strong>Dólar MEP</strong> a través de ellos. El mecanismo es el siguiente: comprás el CEDEAR en pesos, esperás el período de <em>parking</em> establecido por la CNV (que previene el arbitraje inmediato), y luego vendés ese mismo CEDEAR en USD. Para entender la diferencia entre el MEP y el CCL en detalle, leé nuestra <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">guía comparativa Dólar MEP vs CCL</a>.' },
            { t: 'p', html: 'Los USD resultantes quedan en tu cuenta comitente en Argentina. Es una operación legal, pero las reglas de parking cambian periódicamente. Siempre <a href="/faq" title="Preguntas frecuentes sobre PRAGMA.investments">consultá la normativa vigente</a> con tu broker antes de operar.' },
            { t: 'h2', text: 'Tratamiento Impositivo (Consultá a tu Contador)' },
            { t: 'warning', text: 'El régimen impositivo argentino sobre inversiones financieras cambia con frecuencia. La siguiente información es de carácter general y puede estar desactualizada. Consultá siempre a un contador matriculado antes de tomar decisiones con base en consideraciones fiscales.' },
            { t: 'p', html: 'Al momento de redacción de este artículo, la <strong>Ley 27.430</strong> establecía la exención del Impuesto a las Ganancias sobre las ganancias de capital obtenidas por personas físicas residentes en Argentina en operaciones con títulos valores (incluyendo CEDEARs) que cotizaran en mercados autorizados. Sin embargo, los <strong>dividendos</strong> distribuidos sí están sujetos a imposición. Las personas jurídicas tienen un tratamiento diferente.' },
            { t: 'callout', title: '¿Cómo seguir el rendimiento de tus CEDEARs?', body: 'PRAGMA.investments consolida el valor de tus CEDEARs junto con el resto de tu portafolio (cripto, bonos, cash) y los valúa en el tipo de cambio de tu elección: Dólar MEP, CCL o Blue. Así tenés una visión real de tu patrimonio.', cta: { href: '/pricing', label: 'Ver planes y empezar gratis' } },
            { t: 'faq', items: [
                { q: '¿Cuánto capital mínimo necesito para invertir en CEDEARs?', a: 'No existe un mínimo formal establecido por la CNV. En la práctica, podés comenzar con el precio de una sola unidad de CEDEAR, que puede ser desde unos pocos pesos hasta varios cientos según el activo y su ratio de conversión. La mayoría de los brokers argentinos permiten operar desde montos muy bajos.' },
                { q: '¿Los dividendos de CEDEARs se pagan en pesos o dólares?', a: 'Los dividendos se acreditan en pesos en tu cuenta comitente, convertidos al tipo de cambio que aplique según la normativa vigente al momento de la distribución. No se acreditan directamente en dólares en cuentas locales.' },
                { q: '¿Qué pasa con mis CEDEARs si mi broker quiebra?', a: 'Los CEDEARs están registrados a nombre del inversor en la Caja de Valores (CVSA), no del broker. En caso de insolvencia, los activos no forman parte de la masa concursal y podés recuperarlos a través de la CVSA.' },
            ] },
        ],
    },

    'dolar-mep-vs-ccl-diferencias': {
        title: 'Dólar MEP vs CCL: Diferencias Clave para el Inversor Argentino',
        description: 'El Dólar MEP (o Dólar Bolsa) y el Dólar CCL son dos mecanismos distintos para comprar dólares en Argentina. Explicamos las diferencias, cuándo usar cada uno y qué tener en cuenta antes de operar.',
        keywords: ['dolar mep vs ccl diferencia', 'qué es el dolar mep', 'qué es el dolar ccl', 'dolar bolsa argentina', 'contado con liquidación explicado', 'diferencia mep ccl', 'como comprar dolar mep', 'tipo de cambio mep ccl argentina'],
        date: '20 Mar 2026',
        dateISO: '2026-03-20T00:00:00Z',
        category: 'Mercado Argentino',
        accentColor: 'violet',
        subtitle: 'El MEP y el CCL son dos formas legales de acceder al dólar a través del mercado de capitales. La diferencia principal: con el MEP los dólares quedan en Argentina; con el CCL, van al exterior.',
        blocks: [
            { t: 'h2', text: '¿Qué es el Dólar MEP (Dólar Bolsa)?' },
            { t: 'p', html: 'El <strong>Dólar MEP</strong> —también llamado informalmente "Dólar Bolsa"— es un mecanismo de acceso al dólar a través del mercado de capitales. El proceso básico es: comprás un activo financiero en pesos en Argentina (típicamente un bono soberano como el AL30 o GD30, o un <a href="/blog/cedears-guia-completa-2026" title="CEDEARs: guía completa para el inversor argentino">CEDEAR</a>), esperás el período de <em>parking</em>, y luego vendés ese mismo activo por dólares en tu cuenta en Argentina.' },
            { t: 'p', html: 'Los dólares resultantes quedan <strong>en una cuenta en Argentina</strong>: en tu cuenta comitente en el broker o, si los transferís, en una cuenta bancaria local en dólares. No salen del país.' },
            { t: 'h2', text: '¿Qué es el Dólar CCL (Contado con Liquidación)?' },
            { t: 'p', html: 'El <strong>Dólar CCL</strong> ("Contado con Liquidación") usa el mismo mecanismo de compra —adquirís un activo en pesos— pero la venta se realiza en el exterior: el activo (que cotiza tanto en Argentina como en una bolsa extranjera, como NYSE) se vende en la bolsa extranjera y los dólares liquidan en <strong>una cuenta en el exterior</strong>.' },
            { t: 'p', html: 'Para operar CCL necesitás tener (o abrir) una cuenta en un broker con acceso a mercados internacionales. El nombre "contado con liquidación" refiere a que los pesos se liquidan recibiendo dólares al precio de contado del activo en el mercado externo.' },
            { t: 'h2', text: 'Comparativa Directa: MEP vs CCL' },
            { t: 'table', headers: ['Dimensión', 'Dólar MEP', 'Dólar CCL'], rows: [
                ['¿Dónde quedan los USD?', 'En Argentina (cuenta local)', 'En el exterior (cuenta offshore)'],
                ['¿Necesitás cuenta en el exterior?', 'No', 'Sí'],
                ['Precio típico', 'Ligeramente menor', 'Ligeramente mayor'],
                ['Complejidad operativa', 'Baja', 'Media / Alta'],
                ['Uso principal', 'Ahorro en USD locales', 'Dolarización offshore'],
                ['Regulación BCRA', 'Legal, dentro del mercado de capitales', 'Legal, dentro del mercado de capitales'],
            ]},
            { t: 'h2', text: '¿Por qué el CCL es Generalmente más Caro que el MEP?' },
            { t: 'p', html: 'El diferencial de precio entre CCL y MEP refleja la <strong>"prima de salida"</strong>: el valor adicional que tiene para el inversor tener fondos fuera del sistema financiero argentino. En escenarios de mayor incertidumbre o riesgo de restricciones de acceso a ahorros (como los vividos en 2001 o en períodos de "cepo"), esta prima se amplía significativamente.' },
            { t: 'p', html: 'En períodos de mayor estabilidad y libre acceso al sistema, la brecha MEP-CCL se reduce. La amplitud de esa brecha es en sí misma un indicador del <a href="/herramientas/calculadora-riesgo-portafolio" title="Calculadora de riesgo de portafolio gratis">nivel de desconfianza sistémica del mercado</a>.' },
            { t: 'h2', text: 'El Período de Parking: Qué es y Por Qué Existe' },
            { t: 'p', html: 'El período de <strong>parking</strong> es el tiempo mínimo que debés mantener un activo antes de poder venderlo en la moneda opuesta. Fue introducido por el BCRA y la CNV para evitar que la misma persona comprara un activo en pesos y lo vendiera por dólares en la misma jornada, lo que podría usar el MEP/CCL como sustituto del tipo de cambio oficial.' },
            { t: 'warning', text: 'Las reglas de parking —incluyendo los plazos exactos y los instrumentos afectados— cambian con frecuencia por resoluciones del BCRA y la CNV. Antes de realizar cualquier operación MEP o CCL, verificá las condiciones vigentes directamente con tu broker o en el sitio oficial de la CNV.' },
            { t: 'h2', text: '¿Son Legales el MEP y el CCL?' },
            { t: 'p', html: 'Sí. Ambas operaciones se realizan dentro del mercado de capitales regulado por la CNV y son completamente legales. No requieren autorización del BCRA como el acceso al Mercado Único y Libre de Cambios (MULC, donde se compran los "dólares oficiales"). Sin embargo, existe una <a href="/faq" title="Preguntas frecuentes sobre PRAGMA.investments">normativa</a> que restringe el acceso al MEP/CCL a quienes hayan comprado dólares en el MULC en un período reciente —este período también cambia.' },
            { t: 'h2', text: '¿Cuándo Conviene Usar MEP y Cuándo CCL?' },
            { t: 'ul', items: [
                '<strong>Usá MEP si:</strong> querés dolarizar ahorros en Argentina, no necesitás mover fondos al exterior, y priorizás simplicidad operativa.',
                '<strong>Usá CCL si:</strong> querés diversificar geográficamente, invertir directamente en mercados internacionales desde una cuenta offshore, o protegerte ante un escenario de restricción al acceso de divisas en Argentina.',
                '<strong>Considerá ambos si:</strong> manejás <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Gobernanza de capital para inversores">grandes patrimonios</a> donde la diferencia de precio entre MEP y CCL tiene un impacto significativo en tu costo de dolarización.',
            ]},
            { t: 'callout', title: 'MEP y CCL en tu portafolio de PRAGMA', body: 'PRAGMA.investments valúa tu portafolio simultáneamente en Dólar MEP, CCL, Blue y Oficial. Ver tu patrimonio en las cuatro referencias de cambio a la vez te da una imagen completa y honesta de tu situación financiera real.', cta: { href: '/pricing', label: 'Empezar ahora' } },
            { t: 'faq', items: [
                { q: '¿Cuánto tiempo dura el período de parking del MEP?', a: 'El período de parking cambia por resolución del BCRA y la CNV. Históricamente ha variado entre 0 y 5 días hábiles según el instrumento y el período. Siempre verificá la normativa vigente con tu broker antes de operar, ya que puede cambiar sin previo aviso.' },
                { q: '¿Hay límite de cuántos dólares MEP puedo comprar por mes?', a: 'No existe un límite mensual formal para el dólar MEP, a diferencia del cupo mensual del dólar oficial (USD 200). Sin embargo, operaciones frecuentes pueden generar incompatibilidades con otras operaciones en el MULC. Consultá con tu broker para tu perfil específico.' },
                { q: '¿El dólar MEP y el CCL son iguales al dólar blue?', a: 'No son lo mismo. El MEP y CCL se operan dentro del mercado de capitales regulado por la CNV y BYMA. El dólar blue es informal, no regulado. Sus cotizaciones pueden ser similares o divergir significativamente según las condiciones del mercado y las regulaciones vigentes.' },
            ] },
        ],
    },

    'sharpe-ratio-que-es-como-calcularlo': {
        title: 'Sharpe Ratio: Qué Es, Cómo Calcularlo y Para Qué Sirve en tu Portafolio',
        description: 'El Sharpe Ratio mide el retorno de una inversión ajustado por su riesgo. Aprende a calcularlo, interpretarlo y usarlo para comparar portafolios de manera objetiva y tomar mejores decisiones.',
        keywords: ['sharpe ratio qué es', 'cómo calcular sharpe ratio', 'ratio de sharpe inversiones', 'retorno ajustado por riesgo', 'sharpe ratio portafolio', 'métricas de riesgo argentina', 'sharpe ratio cripto', 'analizar portafolio inversiones', 'sortino ratio diferencia'],
        date: '25 Mar 2026',
        dateISO: '2026-03-25T00:00:00Z',
        category: 'Métricas de Riesgo',
        accentColor: 'orange',
        subtitle: 'Un portafolio que gana un 30% anual puede ser peor que uno que gana un 15%, si el primero asumió el doble de riesgo para lograrlo. El Sharpe Ratio cuantifica esa relación en un único número.',
        blocks: [
            { t: 'h2', text: '¿Qué es el Sharpe Ratio?' },
            { t: 'p', html: 'El <strong>Sharpe Ratio</strong> es una métrica financiera que mide la <strong>eficiencia de un portafolio</strong>: cuánto retorno excedente obtenés por cada unidad de riesgo que asumís. Fue desarrollado por el economista William F. Sharpe en 1966, quien ganó el Premio Nobel de Economía en 1990, en parte, por esta contribución.' },
            { t: 'p', html: 'La intuición es directa: si dos portafolios tienen el mismo retorno, el que asumió <em>menos riesgo</em> para lograrlo es objetivamente superior. Si asumieron el mismo riesgo, el de <em>mayor retorno</em> gana. El Sharpe Ratio combina ambas dimensiones en un número comparable.' },
            { t: 'h2', text: 'La Fórmula del Sharpe Ratio' },
            { t: 'formula', formula: 'Sharpe Ratio = (Rp − Rf) / σp', description: 'Rp: retorno del portafolio. Rf: tasa libre de riesgo (ej. rendimiento de Letras del Tesoro de EEUU). σp: desviación estándar de los retornos del portafolio (su volatilidad).' },
            { t: 'p', html: 'El numerador <strong>(Rp − Rf)</strong> es el <em>retorno excedente</em>: cuánto rindió tu portafolio por encima de lo que podrías haber ganado sin riesgo. El denominador <strong>σp</strong> penaliza ese retorno en función de cuánto fluctuó el portafolio para lograrlo.' },
            { t: 'h2', text: 'Cómo Interpretar el Resultado' },
            { t: 'table', headers: ['Sharpe Ratio', 'Interpretación'], rows: [
                ['Negativo', 'El portafolio rindió menos que la tasa libre de riesgo. Cada unidad de riesgo fue en vano.'],
                ['0 — 0.5', 'Retorno modesto por unidad de riesgo. Portafolio sub-óptimo.'],
                ['0.5 — 1.0', 'Aceptable. Siendo compensado razonablemente por el riesgo asumido.'],
                ['1.0 — 2.0', 'Bueno. Relación riesgo/retorno claramente favorable.'],
                ['Mayor a 2.0', 'Excelente. Muy difícil de mantener de forma consistente en el tiempo.'],
            ]},
            { t: 'h2', text: 'Ejemplo Práctico: Dos Portafolios, un Solo Ganador' },
            { t: 'p', html: 'Supongamos dos portafolios durante el último año, con una tasa libre de riesgo del 4% anual:' },
            { t: 'table', headers: ['Portafolio', 'Retorno Anual', 'Volatilidad (σ)', 'Sharpe Ratio'], rows: [
                ['A — 100% Cripto', '+60%', '80%', '(60% − 4%) / 80% = 0.70'],
                ['B — Multi-activo diversificado', '+22%', '12%', '(22% − 4%) / 12% = 1.50'],
            ]},
            { t: 'p', html: 'El Portafolio A aparenta ganar con +60% vs +22%. Pero el Portafolio B tiene un Sharpe de 1.50 contra 0.70 del A. <strong>B es objetivamente más eficiente</strong>: generó más retorno por unidad de riesgo. El inversor de cripto asumió una volatilidad brutal sin ser compensado proporcionalmente.' },
            { t: 'h2', text: 'Sharpe Ratio vs. Sortino Ratio: ¿Cuál Usar?' },
            { t: 'p', html: 'El Sharpe Ratio tiene una limitación importante: trata la volatilidad al alza y a la baja de igual manera. Pero los movimientos hacia arriba no son "riesgo" en el sentido negativo — son lo que queremos. Por eso existe el <strong>Sortino Ratio</strong>, que usa en su denominador solo la <em>desviación estándar de los retornos negativos</em>.' },
            { t: 'ul', items: [
                '<strong>Usá Sharpe Ratio</strong> para comparaciones generales entre portafolios. Es el estándar de la industria y el más fácil de benchmarkear.',
                '<strong>Usá Sortino Ratio</strong> cuando tu portafolio tiene alta asimetría (muchas opciones, cripto, activos con skewness positivo). Penaliza solo el riesgo a la baja.',
                '<strong>Ambos se complementan:</strong> si el Sortino es significativamente mayor que el Sharpe, tu portafolio tiene "buena volatilidad" (sube mucho, baja poco). Si son similares, la volatilidad es simétrica.',
            ]},
            { t: 'h2', text: 'Limitaciones del Sharpe Ratio que Debes Conocer' },
            { t: 'ul', items: [
                '<strong>No captura el riesgo de cola:</strong> un portafolio puede tener un Sharpe alto y sufrir un <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown">Maximum Drawdown</a> catastrófico. Un Sharpe de 2.0 no protege de un crash del 70%.',
                '<strong>Depende del período analizado:</strong> un Sharpe calculado en un año alcista puede ser muy diferente al de un ciclo completo. Calculá siempre sobre períodos de al menos 3-5 años.',
                '<strong>La tasa libre de riesgo importa:</strong> para el <a href="/blog/cedears-guia-completa-2026" title="CEDEARs: guía para el inversor argentino">inversor argentino</a>, la elección de Rf es compleja. ¿Usás la tasa de letras de EEUU? ¿Una Letes? La métrica cambia según la elección.',
                '<strong>Asume distribución normal:</strong> activos como opciones o ciertos derivados tienen distribuciones asimétricas. En esos casos el Sharpe puede ser engañoso.',
            ]},
            { t: 'h2', text: 'El Sharpe Ratio y la Gobernanza de Capital' },
            { t: 'p', html: 'Calculár el Sharpe Ratio no sirve de nada si no lo usás como insumo para decisiones concretas. En el contexto de la <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Gobernanza de capital para inversores">gobernanza de capital sistémica</a>, el Sharpe Ratio debería revisarse periódicamente para verificar que cada nueva posición mejora o al menos no deteriora la eficiencia del portafolio en su conjunto.' },
            { t: 'p', html: 'PRAGMA.investments calcula el Sharpe Ratio de tu portafolio en múltiples monedas simultáneamente: ARS, USD oficial, <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">Dólar MEP y Dólar CCL</a>. Esta perspectiva múltiple es la única forma de tener una visión honesta de la eficiencia real en el contexto argentino.' },
            { t: 'callout', title: 'Analizá la eficiencia de tu portafolio', body: 'PRAGMA.investments calcula automáticamente el Sharpe Ratio, Sortino Ratio, Alpha, Beta y Maximum Drawdown. Sin fórmulas manuales ni hojas de cálculo.', cta: { href: '/pricing', label: 'Ver planes y funcionalidades' } },
            { t: 'faq', items: [
                { q: '¿Cuál es un buen Sharpe Ratio para un portafolio de criptomonedas?', a: 'En cripto, un Sharpe Ratio por encima de 1.0 ya es notable dada la alta volatilidad. Bitcoin históricamente ha tenido Sharpe Ratios entre -0.5 y 1.5 según el período analizado. En ciclos alcistas puede superar 2.0; en inviernos cripto cae drásticamente. El Sortino Ratio suele ser más informativo para portafolios cripto.' },
                { q: '¿El Sharpe Ratio del S&P 500 es un buen benchmark?', a: 'El S&P 500 históricamente ha tenido un Sharpe Ratio de aproximadamente 0.5 a 0.6 en períodos largos (30+ años). Es un benchmark razonable para portafolios diversificados. Si tu portafolio tiene Sharpe consistentemente inferior al del S&P 500 con más activos y más complejidad, probablemente estés asumiendo riesgo innecesario.' },
                { q: '¿Cómo afecta la inflación argentina al Sharpe Ratio?', a: 'Significativamente. Si medís el Sharpe en pesos con una tasa libre de riesgo en pesos (ej. tasa de plazo fijo), las altas tasas nominales argentinas elevan el Rf y reducen el numerador. Por eso recomendamos calcular el Sharpe tanto en pesos como en Dólar MEP para tener una imagen completa.' },
            ]},
        ],
    },

    'como-armar-portafolio-desde-cero-argentina': {
        title: 'Cómo Armar un Portafolio de Inversiones desde Cero en Argentina (2026)',
        description: 'Guía paso a paso para construir un portafolio de inversiones en Argentina: cómo elegir activos, diversificar entre CEDEARs, cripto, bonos y pesos, gestionar el riesgo y evitar los errores más comunes.',
        keywords: ['cómo armar un portafolio de inversiones', 'portafolio de inversiones argentina 2026', 'cómo invertir desde cero argentina', 'diversificación de portafolio', 'armado de cartera argentina', 'portafolio cedears cripto bonos', 'estrategia de inversión argentina', 'gestión de portafolio argentina', 'invertir en argentina guía'],
        date: '1 Abr 2026',
        dateISO: '2026-04-01T00:00:00Z',
        category: 'Estrategia',
        accentColor: 'emerald',
        subtitle: 'No existe el portafolio perfecto, pero sí existen principios matemáticos y conductuales que separan a los inversores que sobreviven las crisis de los que se destruyen en ellas. Esta es la guía que nadie te da completa.',
        blocks: [
            { t: 'h2', text: 'El Error que Comete el 90% de los Inversores al Empezar' },
            { t: 'p', html: 'La mayoría de los inversores novatos empiezan comprando activos antes de tener una estrategia. Ven que Bitcoin subió 40%, compran. Ven que Apple cayó 10%, compran. Reaccionan al precio, no a un plan. El resultado es un conjunto desorganizado de activos sin coherencia entre sí, sin criterio de salida y con más riesgo del que el inversor realmente tolera.' },
            { t: 'p', html: 'Armar un portafolio no es elegir activos: es construir un sistema. Un sistema que define <em>por qué</em> entrás, <em>cuándo</em> salís y <em>cuánto</em> estás dispuesto a perder en el proceso. Sin esa estructura, no estás invirtiendo: estás especulando.' },
            { t: 'h2', text: 'Paso 1: Definir tu Objetivo y Horizonte Temporal' },
            { t: 'p', html: 'Antes de elegir un solo activo, necesitás responder: <strong>¿para qué estás invirtiendo y en cuánto tiempo necesitás ese dinero?</strong> La respuesta determina absolutamente todo lo demás.' },
            { t: 'table', headers: ['Horizonte', 'Perfil', 'Ejemplos de Objetivo'], rows: [
                ['1-2 años', 'Corto plazo', 'Ahorro para viaje, auto, capital de trabajo'],
                ['3-7 años', 'Mediano plazo', 'Entrada a inmueble, fondo de educación, emprendimiento'],
                ['7+ años', 'Largo plazo', 'Jubilación, libertad financiera, patrimonio generacional'],
            ]},
            { t: 'p', html: 'Un portafolio de corto plazo <em>no puede</em> tener alta concentración en cripto o acciones de crecimiento. Si necesitás el dinero en 18 meses y tu portafolio cae un 60%, no tenés tiempo de recuperarte. El horizonte temporal es el filtro más importante antes de cualquier decisión de activo.' },
            { t: 'h2', text: 'Paso 2: Determinar tu Tolerancia Real al Riesgo' },
            { t: 'p', html: 'Atención: la tolerancia al riesgo "real" es distinta a la que declarás en un formulario. La tolerancia real es la que determina si vas a mantener las posiciones cuando tu portafolio caiga un 30%. Los estudios de finanzas conductuales demuestran sistemáticamente que la mayoría de los inversores sobreestima su tolerancia al riesgo hasta que experimentan una caída real.' },
            { t: 'p', html: 'Una heurística práctica: si ver tu portafolio caer un X% te genera la urgencia de vender todo, eso es tu límite real, no el que declaraste. Diseñá tu portafolio para que el <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown">Maximum Drawdown</a> máximo esté dentro de ese umbral.' },
            { t: 'h2', text: 'Paso 3: Los Activos Disponibles en Argentina' },
            { t: 'ul', items: [
                '<strong><a href="/blog/cedears-guia-completa-2026" title="CEDEARs: guía completa para el inversor argentino">CEDEARs</a>:</strong> acciones y ETFs globales (Apple, S&P 500, Nasdaq) en pesos con cobertura cambiaria natural. Ideal para exposición internacional desde una cuenta local.',
                '<strong>Bonos Soberanos Argentinos (AL30, GD30):</strong> renta fija en dólares con riesgo soberano. Alta volatilidad histórica, pero también altos rendimientos en momentos de normalización.',
                '<strong>Criptomonedas:</strong> Bitcoin, Ethereum y altcoins. Acceso a través de exchanges como Lemon, Buenbit, Binance. Volatilidad extrema pero liquidez 24/7.',
                '<strong>Fondos Comunes de Inversión (FCI):</strong> acceso a carteras diversificadas gestionadas profesionalmente, disponibles desde los brokers.',
                '<strong><a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">Dólar MEP / CCL</a>:</strong> dolarización legal del ahorro como parte de la estrategia de preservación de valor.',
                '<strong>Efectivo en pesos (liquidez de emergencia):</strong> siempre necesaria. Plazos fijos, money markets o FCI de renta fija de muy corto plazo.',
            ]},
            { t: 'h2', text: 'Paso 4: Construir la Cartera con Principios de Diversificación' },
            { t: 'p', html: 'Diversificar no es solo tener muchos activos: es tener activos con <strong>baja correlación entre sí</strong>. Si Bitcoin y una acción tecnológica caen juntos en los mismos momentos (correlación alta), tenés dos activos pero un solo riesgo.' },
            { t: 'table', headers: ['Perfil de Riesgo', 'CEDEARs / Acciones', 'Bonos / Renta Fija', 'Cripto', 'Dólar / Liquidez'], rows: [
                ['Conservador', '20%', '50%', '5%', '25%'],
                ['Moderado', '40%', '30%', '10%', '20%'],
                ['Balanceado', '50%', '20%', '15%', '15%'],
                ['Agresivo', '40%', '10%', '35%', '15%'],
                ['Muy Agresivo', '30%', '0%', '55%', '15%'],
            ]},
            { t: 'warning', text: 'Las allocations de la tabla son ilustrativas y no constituyen asesoramiento financiero. Tu distribución óptima depende de tu situación fiscal, horizonte temporal, tolerancia al riesgo y objetivos personales. Consultá a un asesor financiero matriculado.' },
            { t: 'h2', text: 'Paso 5: Límites de Posición y Gestión del Riesgo' },
            { t: 'p', html: 'Una de las reglas más importantes del portfolio management profesional es la <strong>limitación de concentración por activo individual</strong>. Una posición individual nunca debería representar más del 10-15% del portafolio total en activos de alta volatilidad (cripto, acciones individuales). Para activos estables (bonos soberanos de alta calificación, cash) puede ser mayor.' },
            { t: 'ul', items: [
                '<strong>Regla del 5%:</strong> ninguna posición individual representa más del 5% del portafolio para inversores con perfil moderado.',
                '<strong>Stop Loss conceptual:</strong> definí de antemano a qué nivel de pérdida revisás o cerrás una posición. No lo decidás en el momento de la caída.',
                '<strong>Rebalanceo periódico:</strong> si un activo crece y supera tu allocación objetivo (ej. pasó de 10% a 20%), rebalanceás vendiendo parte y redistribuyendo. Esto fuerza el "buy low, sell high" de forma sistemática.',
            ]},
            { t: 'h2', text: 'Paso 6: La Bitácora de Tesis como Columna Vertebral' },
            { t: 'p', html: 'El componente más ignorado de la construcción de portafolios es <strong>documentar por qué comprás cada activo antes de comprarlo</strong>. Esto parece trivial hasta que tu posición cae un 40% y tenés que decidir si agregar, mantener o salir.' },
            { t: 'p', html: 'Sin una tesis escrita, la decisión en ese momento la toma el miedo, no la razón. Una bitácora obliga a formular: ¿cuál es mi hipótesis sobre este activo? ¿Qué debería pasar para que esa hipótesis sea incorrecta? ¿Cuál es mi precio objetivo y mi stop loss? Esto es lo que distingue la <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Gobernanza de capital para inversores">gobernanza de capital sistémica</a> de la especulación reactiva.' },
            { t: 'callout', title: 'Construí tu portafolio con estructura real', body: 'PRAGMA.investments consolida tus CEDEARs, cripto, bonos y cash en una sola plataforma. Incluye Simulador de Escenarios para testear la resiliencia de tu cartera antes de commitear capital.', cta: { href: '/pricing', label: 'Empezar gratis' } },
            { t: 'faq', items: [
                { q: '¿Con cuánto dinero conviene empezar a invertir en Argentina?', a: 'No existe un mínimo técnico formal: podés empezar con el equivalente a un CEDEAR (desde pocos pesos). Sin embargo, con montos muy pequeños los costos de transacción (comisiones) representan un porcentaje alto. Un punto de partida razonable para construir un portafolio mínimamente diversificado suele estar entre ARS 100.000 y USD 500.' },
                { q: '¿Cuántos activos distintos debería tener un portafolio?', a: 'La teoría moderna de portafolios sugiere que la mayor parte de la reducción de riesgo por diversificación se logra con 15-20 activos no correlacionados. Más de eso agrega complejidad sin reducir el riesgo significativamente. Para la mayoría de los inversores individuales, 5-10 posiciones bien elegidas es suficiente.' },
                { q: '¿Con qué frecuencia debo revisar y rebalancear mi portafolio?', a: 'Para la mayoría de los inversores de largo plazo, una revisión trimestral es suficiente. Rebalancear con demasiada frecuencia genera costos de transacción y puede interferir con las tesis de largo plazo. Una buena regla: rebalanceá cuando algún activo se desvíe más de un 5% de su allocación objetivo.' },
            ]},
        ],
    },

    'bonos-soberanos-argentinos-al30-gd30': {
        title: 'Bonos Soberanos Argentinos AL30 y GD30: Guía para Invertir en Renta Fija',
        description: 'Guía completa sobre los bonos soberanos AL30 y GD30: qué son, cómo cotizan, por qué se usan para el dólar MEP y CCL, sus riesgos reales y cómo incorporarlos a un portafolio equilibrado.',
        keywords: ['al30 qué es', 'gd30 bono argentino', 'bonos soberanos argentina', 'como invertir al30', 'bono al30 dólar mep', 'renta fija argentina', 'bonos en dólares argentina', 'diferencia al30 gd30', 'ley argentina bonos ley nueva york', 'invertir renta fija argentina 2026'],
        date: '8 Abr 2026',
        dateISO: '2026-04-08T00:00:00Z',
        category: 'Mercado Argentino',
        accentColor: 'blue',
        subtitle: 'El AL30 y el GD30 son los bonos soberanos argentinos más operados del mercado local. Entenderlos es clave para acceder al dólar MEP, construir exposición a renta fija en dólares y navegar el riesgo soberano argentino.',
        blocks: [
            { t: 'h2', text: '¿Qué Son los Bonos Soberanos Argentinos?' },
            { t: 'p', html: 'Los <strong>bonos soberanos</strong> son instrumentos de deuda emitidos por el Estado Nacional argentino. Al comprar un bono soberano, le prestás dinero al Estado a cambio de una tasa de interés (cupón) y la devolución del capital al vencimiento. Son instrumentos de <strong>renta fija</strong> porque el flujo de pagos está predeterminado al momento de la emisión.' },
            { t: 'p', html: 'A diferencia de las acciones o <a href="/blog/cedears-guia-completa-2026" title="CEDEARs: guía completa para el inversor argentino">CEDEARs</a>, los bonos no representan participación en una empresa. Representan una deuda del Estado. Su riesgo principal no es la volatilidad de una empresa, sino el <strong>riesgo soberano</strong>: la capacidad y voluntad del Estado de cumplir sus compromisos de pago.' },
            { t: 'h2', text: 'AL30 y GD30: Las Diferencias Clave' },
            { t: 'p', html: 'El <strong>AL30</strong> (Bono del Estado Nacional en Dólares Ley Argentina 2030) y el <strong>GD30</strong> (Bono del Estado Nacional en Dólares Ley Nueva York 2030) son los dos bonos soberanos más operados en Argentina. Ambos pagan en dólares y vencen en 2030, pero difieren en un aspecto fundamental: la ley bajo la cual se rigen.' },
            { t: 'table', headers: ['Dimensión', 'AL30', 'GD30'], rows: [
                ['Denominación legal', 'Ley Argentina', 'Ley Nueva York (EE.UU.)'],
                ['¿Dónde cotiza en USD?', 'BYMA (Argentina)', 'NYSE/Euroclear (exterior)'],
                ['Acceso MEP', 'Sí — operación local', 'Sí — operación local'],
                ['Acceso CCL', 'Limitado', 'Sí — operación exterior'],
                ['Precio típico en USD', 'Ligeramente menor', 'Ligeramente mayor'],
                ['Riesgo de default', 'Mayor — ley local', 'Menor — jurisdicción extranjera'],
                ['Liquidez local', 'Muy alta', 'Alta'],
            ]},
            { t: 'p', html: 'La diferencia de precio entre AL30 y GD30 refleja la <strong>"prima de jurisdicción"</strong>: el mercado paga más por el GD30 porque, en caso de default soberano, los tenedores de bonos bajo ley de Nueva York tienen mayor capacidad de litigar contra el Estado argentino en tribunales extranjeros. Los episodios de 2001 y 2020 demuestran que esta distinción no es teórica.' },
            { t: 'h2', text: '¿Por Qué Se Usan el AL30 y GD30 para el Dólar MEP y CCL?' },
            { t: 'p', html: 'La razón es estructural: el AL30 y el GD30 cotizan <em>en dos monedas</em> en el mercado local. Podés comprarlos en pesos (tramo ARS) y venderlos en dólares (tramo USD), o viceversa. Esta dualidad de cotización es exactamente lo que permite el mecanismo del <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">Dólar MEP y el Dólar CCL</a>.' },
            { t: 'ul', items: [
                '<strong>Para el MEP:</strong> comprás AL30 o GD30 en pesos en Argentina → esperás el período de parking → vendés en dólares en Argentina. Los USD quedan en tu cuenta comitente local.',
                '<strong>Para el CCL:</strong> comprás GD30 en pesos en Argentina → esperás el parking → vendés en dólares en el exterior (NYSE o Euroclear). Los USD quedan en tu cuenta offshore.',
            ]},
            { t: 'h2', text: 'Cómo Se Calcula el Rendimiento de un Bono' },
            { t: 'p', html: 'Los bonos no se analizan por su precio sino por su <strong>Tasa Interna de Retorno (TIR)</strong> o <em>yield to maturity</em>: la tasa de rendimiento implícita si comprás el bono al precio actual y lo mantenés hasta el vencimiento, cobrando todos los cupones. Esta tasa está inversamente relacionada con el precio: cuando el precio sube, la TIR baja y viceversa.' },
            { t: 'formula', formula: 'Precio del Bono = Σ [Cupón / (1 + TIR)^t] + [Valor Nominal / (1 + TIR)^n]', description: 'Donde t es cada período de pago de cupones y n es el vencimiento. Cuanto mayor es el riesgo percibido del emisor (ej. Argentina), mayor es la TIR que exige el mercado y menor el precio.' },
            { t: 'h2', text: 'Riesgos de Invertir en Bonos Soberanos Argentinos' },
            { t: 'ul', items: [
                '<strong>Riesgo de default:</strong> Argentina tiene 9 defaults soberanos en su historia. El más reciente fue en 2020. La probabilidad de un nuevo evento de estrés es un riesgo real que el mercado descuenta en la TIR.',
                '<strong>Riesgo de tipo de cambio:</strong> aunque el bono está denominado en USD, comprarlo en pesos implica exposición al tipo de cambio. Un cambio en las brechas entre <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">MEP, CCL y oficial</a> afecta el retorno en términos reales.',
                '<strong>Riesgo de duración:</strong> los bonos con vencimiento más largo son más sensibles a cambios en las tasas de interés. Si la TIR sube un 1%, los bonos de mayor duration caen más en precio.',
                '<strong>Riesgo de liquidez:</strong> aunque el AL30 y GD30 son los más líquidos del mercado local, en momentos de pánico la liquidez puede reducirse drásticamente y los spreads bid-ask se amplían.',
                '<strong>Riesgo regulatorio:</strong> el BCRA y la CNV pueden modificar las condiciones de operación, parking y acceso a los tramos en USD.',
            ]},
            { t: 'h2', text: 'Tratamiento Impositivo de los Bonos' },
            { t: 'warning', text: 'El régimen impositivo sobre bonos soberanos argentinos puede cambiar. Lo siguiente es orientativo y puede estar desactualizado. Consultá siempre a un contador matriculado antes de tomar decisiones.' },
            { t: 'p', html: 'Bajo la normativa vigente al momento de redacción, las ganancias de capital por la venta de bonos públicos (diferencia entre precio de compra y precio de venta) estaban <strong>exentas del Impuesto a las Ganancias para personas físicas residentes</strong>. Sin embargo, los intereses (cupones) pueden tener tratamiento diferente. Las personas jurídicas tienen tratamiento distinto al de las personas físicas.' },
            { t: 'h2', text: 'Los Bonos en un Portafolio Equilibrado' },
            { t: 'p', html: 'Los bonos soberanos argentinos tienen un comportamiento singular en el contexto de un portafolio local. No ofrecen la "seguridad" clásica de la renta fija de países desarrollados, pero sí ofrecen <strong>exposición a dólares con alta liquidez</strong> y la posibilidad de capturar mejoras en el riesgo soberano (compression de spread) cuando el contexto macroeconómico mejora.' },
            { t: 'p', html: 'Dentro de una estrategia de <a href="/blog/como-armar-portafolio-desde-cero-argentina" title="Cómo armar un portafolio de inversiones en Argentina">armado de portafolio</a>, los bonos soberanos argentinos suelen ocupar el rol de "renta fija de alto rendimiento con riesgo soberano": mayor rentabilidad que un bono del tesoro americano, pero con riesgo de default no despreciable. No son sustitutos del cash o los bonos investment grade.' },
            { t: 'callout', title: 'Seguí tus bonos con valuación real', body: 'PRAGMA.investments valúa tu posición en AL30, GD30 y otros bonos soberanos a precio de mercado en tiempo real, en ARS, MEP y CCL simultáneamente.', cta: { href: '/pricing', label: 'Empezar gratis' } },
            { t: 'faq', items: [
                { q: '¿Cuál es la diferencia entre AL30 y AL30D?', a: 'El AL30D es el tramo del AL30 que cotiza en dólares en el mercado local (la "D" indica dólares). El AL30 base cotiza en pesos. Son el mismo bono subyacente pero en distintos tramos de moneda. La relación entre ambos precios determina el tipo de cambio implícito MEP.' },
                { q: '¿Puedo comprar AL30 o GD30 con un broker digital como Lemon o Cocos?', a: 'Depende del broker. La mayoría de los brokers habilitados por la CNV (IOL, PPI, Cocos Capital, Balanz, entre otros) permiten operar bonos soberanos. Algunos brokers enfocados en cripto pueden no tener acceso al mercado de capitales regulado. Verificá las habilitaciones de tu broker antes de operar.' },
                { q: '¿Cuándo conviene comprar bonos soberanos argentinos vs CEDEARs?', a: 'Los bonos son preferibles cuando querés exposición en dólares con un flujo de pagos predeterminado (cupones periódicos), cuando el contexto macro favorece la compresión del riesgo soberano, o cuando necesitás el instrumento para una operación MEP/CCL. Los CEDEARs son preferibles para capturar crecimiento de empresas globales con cobertura cambiaria. No son sustitutos entre sí.' },
            ]},
        ],
    },

    'que-es-el-sortino-ratio': {
        title: 'Qué es el Sortino Ratio y Por Qué es Mejor que el Sharpe para Inversores Individuales',
        description: 'El Sortino Ratio mejora al Sharpe Ratio porque solo penaliza la volatilidad negativa, no los rendimientos excepcionales. Aprende a calcularlo y cuándo usarlo en tu portafolio.',
        keywords: ['sortino ratio', 'qué es sortino ratio', 'sortino ratio vs sharpe ratio', 'volatilidad negativa portafolio', 'métricas de riesgo inversión', 'downside deviation', 'rendimiento ajustado por riesgo', 'inversiones argentina'],
        date: '15 Abr 2026',
        dateISO: '2026-04-15T00:00:00Z',
        category: 'Métricas de Riesgo',
        accentColor: 'blue',
        subtitle: 'El Sharpe penaliza tanto las subidas como las bajadas. El Sortino solo penaliza lo que realmente te duele: las pérdidas.',
        blocks: [
            { t: 'h2', text: 'El Problema del Sharpe Ratio que el Sortino Resuelve' },
            { t: 'p', html: 'El <a href="/blog/sharpe-ratio-que-es-como-calcularlo" title="Qué es el Ratio de Sharpe y cómo calcularlo"><strong>Ratio de Sharpe</strong></a> divide el exceso de retorno por la <em>volatilidad total</em> del portafolio —incluyendo la volatilidad al alza. Esto genera una paradoja: un portafolio con muchas subidas pronunciadas es "penalizado" por el Sharpe de la misma manera que uno con muchas caídas abruptas.' },
            { t: 'p', html: 'Como inversor, un rendimiento del +15% en una semana no te genera ningún daño. Una caída del −15% sí. El <strong>Sortino Ratio</strong> fue diseñado por Frank Sortino precisamente para resolver esto: solo considera la <em>desviación negativa</em> como riesgo real.' },
            { t: 'h2', text: 'Fórmula del Sortino Ratio' },
            { t: 'formula', formula: 'Sortino = (Retorno del Portafolio − Tasa Mínima Aceptable) / Desviación Negativa', description: 'La Tasa Mínima Aceptable (MAR) puede ser 0%, la tasa libre de riesgo, o un benchmark personal. La Desviación Negativa (Downside Deviation) calcula la desviación estándar usando solo los retornos que caen por debajo de la MAR.' },
            { t: 'h2', text: 'Cómo Calcular la Desviación Negativa' },
            { t: 'p', html: 'A diferencia de la desviación estándar clásica, la desviación negativa filtra solo los retornos por debajo de la MAR. Si el retorno mensual supera la MAR, ese período contribuye con cero a la desviación negativa —no existe "exceso de riesgo positivo".' },
            { t: 'table', headers: ['Mes', 'Retorno', '¿Por debajo de MAR (0%)?', 'Contribución al Downside'], rows: [
                ['Ene', '+4.2%', 'No', '0'],
                ['Feb', '−3.1%', 'Sí', '(−3.1)² = 9.61'],
                ['Mar', '+8.5%', 'No', '0'],
                ['Abr', '−5.8%', 'Sí', '(−5.8)² = 33.64'],
                ['May', '+2.1%', 'No', '0'],
                ['Jun', '−1.2%', 'Sí', '(−1.2)² = 1.44'],
            ]},
            { t: 'p', html: 'Desviación negativa = √((9.61 + 33.64 + 1.44) / 6) = √7.45 ≈ 2.73%. Si el retorno promedio del período fue +0.8% y la MAR es 0%, el Sortino = 0.8% / 2.73% ≈ 0.29.' },
            { t: 'h2', text: 'Sortino vs Sharpe: ¿Cuándo Usar Cada Uno?' },
            { t: 'table', headers: ['Criterio', 'Sharpe Ratio', 'Sortino Ratio'], rows: [
                ['Volatilidad considerada', 'Total (alza + baja)', 'Solo negativa (downside)'],
                ['Ideal para', 'Comparar fondos simétricos', 'Portafolios asimétricos o con momentum'],
                ['Penaliza subidas abruptas', 'Sí', 'No'],
                ['Más conservador', 'En mercados bajistas', 'En mercados alcistas'],
                ['Uso en práctica', 'Fondos comunes, ETFs', 'Portafolios individuales activos'],
            ]},
            { t: 'h2', text: 'Interpretación de Resultados' },
            { t: 'ul', items: [
                '<strong>Sortino &lt; 0:</strong> el portafolio rinde por debajo de la MAR ajustado por riesgo. Señal de alerta.',
                '<strong>Sortino entre 0 y 1:</strong> retorno positivo pero insuficiente para compensar el riesgo de caída. Aceptable si el contexto de mercado es adverso.',
                '<strong>Sortino entre 1 y 2:</strong> buen equilibrio rendimiento/riesgo bajista. Zona de confort para portafolios moderados.',
                '<strong>Sortino &gt; 2:</strong> excelente. El portafolio genera rendimiento significativo en relación al riesgo de caída asumido.',
            ]},
            { t: 'h2', text: 'Limitaciones del Sortino Ratio' },
            { t: 'p', html: 'El Sortino no es infalible. Con pocos períodos de datos (menos de 24 meses) la desviación negativa puede ser estadísticamente inestable —una sola caída extrema distorsiona el cálculo. También asume que la MAR es estática, cuando en realidad un inversor en Argentina puede tener una MAR variable según la inflación o el tipo de cambio.' },
            { t: 'p', html: 'La métrica ideal es usarlo en conjunto con el <a href="/blog/como-calcular-maximum-drawdown" title="Qué es el Maximum Drawdown"><strong>Maximum Drawdown</strong></a>: el Sortino mide la volatilidad bajista promedio, el MDD mide el peor escenario puntual. Juntos dan una imagen completa del riesgo real del portafolio.' },
            { t: 'callout', title: 'Calculá el Sortino de tu Portafolio', body: 'PRAGMA.investments calcula el Sortino Ratio, Sharpe y Maximum Drawdown de tu portafolio automáticamente con datos históricos reales. Sin fórmulas manuales.', cta: { href: '/herramientas/calculadora-riesgo-portafolio', label: 'Usar calculadora gratis' } },
            { t: 'faq', items: [
                { q: '¿El Sortino Ratio siempre es mejor que el Sharpe?', a: 'No necesariamente. El Sharpe es más estándar y ampliamente comparable entre fondos. El Sortino es más relevante para inversores individuales con objetivos específicos de retorno mínimo. Para comparar tu portafolio contra un benchmark institucional, el Sharpe sigue siendo la referencia.' },
                { q: '¿Qué MAR debo usar para Argentina?', a: 'Depende de tu objetivo. Si querés superar la inflación, usá la tasa de inflación mensual como MAR. Si querés superar un plazo fijo, usá esa tasa. Si el objetivo es simplemente no perder en dólares, usá 0% como MAR. No existe una respuesta universal.' },
                { q: '¿Cuántos meses de historia necesito para que el Sortino sea confiable?', a: 'Como mínimo 24 meses, idealmente 36 o más. Con menos datos, la presencia o ausencia de un solo mes con caída extrema puede cambiar el resultado radicalmente. Para períodos cortos, priorizá el Maximum Drawdown como métrica de riesgo.' },
            ]},
        ],
    },

    'como-trackear-cripto-en-argentina': {
        title: 'Cómo Trackear Criptomonedas en Argentina: Guía para Inversores con Portafolios Mixtos',
        description: 'Trackear cripto en Argentina tiene complejidades únicas: múltiples exchanges, precios en ARS y USD, brecha cambiaria y activos como stablecoins. Aprende a organizar y medir tu exposición cripto correctamente.',
        keywords: ['trackear cripto argentina', 'tracker criptomonedas argentina', 'portafolio cripto argentina', 'bitcoin argentina peso dólar', 'stablecoins argentina tracker', 'USDT precio argentina', 'cripto portafolio mixto', 'seguimiento inversiones cripto'],
        date: '22 Abr 2026',
        dateISO: '2026-04-22T00:00:00Z',
        category: 'Mercado Argentino',
        accentColor: 'emerald',
        subtitle: 'Un portafolio cripto en Argentina no es solo "Bitcoin + Ethereum". Es un problema de unificación monetaria, tipo de cambio implícito y trazabilidad que la mayoría de los trackers globales no resuelven.',
        blocks: [
            { t: 'h2', text: 'El Problema Específico del Inversor Cripto Argentino' },
            { t: 'p', html: 'Un inversor en EE.UU. que compra Bitcoin en Coinbase tiene un problema simple de tracking: USD in, BTC out, precio en USD. En Argentina, el mismo inversor enfrenta: ¿a qué tipo de cambio valuás tu BTC? ¿Al oficial, al <a href="/blog/dolar-mep-vs-ccl-diferencias" title="Dólar MEP vs CCL: diferencias clave">MEP, al CCL</a>, o al precio del exchange cripto local? ¿Cómo comparás una posición en USDT contra una en CEDEARs? ¿Cuánto de tu patrimonio cripto "equivale" en poder adquisitivo real?' },
            { t: 'p', html: 'La mayoría de los trackers globales (CoinGecko, CoinMarketCap, Delta) calculan en USD al tipo de cambio oficial, que no refleja la realidad del mercado argentino. El resultado: un portafolio que parece rentable en dólares pero que, medido en términos reales (poder de compra local), puede estar perdiendo.' },
            { t: 'h2', text: 'Los 4 Errores Más Comunes al Trackear Cripto en Argentina' },
            { t: 'ul', items: [
                '<strong>Mezclar tipos de cambio:</strong> valuar BTC al precio de Binance (USD) pero stablecoins al precio del exchange local (que incluye la brecha) distorsiona el total del portafolio.',
                '<strong>Ignorar el costo de entrada:</strong> si compraste USDT con pesos al tipo de cambio informal, tu precio de costo real en USD es diferente al precio de Binance. El "gain" o "loss" cambia completamente.',
                '<strong>No contabilizar fees:</strong> los exchanges cripto argentinos tienen spreads de 1-4% en cada operación. Una operación aparentemente rentable puede ser negativa una vez descontados los fees acumulados.',
                '<strong>Usar una sola unidad de cuenta:</strong> en Argentina, medir todo en ARS distorsiona por inflación. Medir todo en USD ignora los costos locales. La solución es tener al menos dos unidades de cuenta simultáneas.',
            ]},
            { t: 'h2', text: 'Qué Datos Necesitás Registrar por Cada Operación' },
            { t: 'table', headers: ['Campo', 'Ejemplo', 'Por qué importa'], rows: [
                ['Fecha exacta', '2026-03-15', 'El tipo de cambio varía día a día'],
                ['Exchange usado', 'Lemon / Binance P2P', 'Precios difieren entre exchanges'],
                ['Cantidad comprada', '0.005 BTC', 'Unidad base del activo'],
                ['Precio pagado (cripto)', 'USD 87.450', 'Precio de referencia global'],
                ['Monto en ARS pagado', '$9.200.000', 'Costo real en moneda local'],
                ['Tipo de cambio implícito', '$1.052.571/USD', 'Calculado automáticamente'],
                ['Fee pagado', '1.2%', 'Costo de fricción real'],
            ]},
            { t: 'h2', text: 'Stablecoins: El Caso Especial' },
            { t: 'p', html: 'Las stablecoins (USDT, USDC, DAI) son el activo cripto con más particularidades en Argentina. Técnicamente equivalen a USD 1, pero su precio en ARS varía según la brecha cambiaria. En momentos de alta brecha, USDT puede cotizar en pesos un 15-20% por encima del dólar MEP.' },
            { t: 'p', html: 'Esto crea una paradoja: <strong>¿valuás tu USDT a USD 1 o al precio de mercado en ARS?</strong> La respuesta correcta depende de cómo planeás usarlas. Si vas a convertirlas a pesos, el precio de mercado es el relevante. Si las usás como dólares para operar en cripto, USD 1 es la referencia. Tu tracker debería permitirte elegir.' },
            { t: 'h2', text: 'La Estructura de un Portafolio Mixto (Cripto + Tradicional)' },
            { t: 'p', html: 'Para inversores que combinan cripto con acciones, <a href="/blog/bonos-soberanos-argentinos-al30-gd30" title="AL30 y GD30: guía completa">bonos</a>, <a href="/blog/cedears-guia-completa-2026" title="Guía completa de CEDEARs">CEDEARs</a> y pesos, el problema del tracking se multiplica. La solución no es un tracker cripto separado y un tracker de bolsa separado: eso te da dos vistas parciales sin coherencia.' },
            { t: 'p', html: 'La solución es un <a href="/blog/tracker-de-portafolio-argentina" title="Tracker de portafolio para Argentina"><strong>tracker de portafolio unificado</strong></a> que entienda la lógica argentina: múltiples monedas, múltiples instrumentos, múltiples tipos de cambio. La exposición real al riesgo cambiario de tu portafolio solo se puede medir cuando todos los activos están en el mismo sistema.' },
            { t: 'callout', title: 'Portafolio Mixto en PRAGMA.investments', body: 'PRAGMA.investments unifica cripto, CEDEARs, bonos y acciones en un solo portafolio con valuación en ARS, USD MEP y USD CCL simultáneos. Sin spreadsheets separados.', cta: { href: '/pricing', label: 'Empezar gratis' } },
            { t: 'faq', items: [
                { q: '¿Qué exchange uso como referencia de precio para Bitcoin en Argentina?', a: 'Para análisis de portafolio, lo más consistente es usar el precio de Binance o CoinGecko en USD y luego convertir al tipo de cambio relevante para tu caso (MEP si operás desde broker local, CCL si operás internacionalmente, informal si usás P2P). Lo importante es ser consistente: siempre el mismo tipo de cambio para el mismo tipo de activo.' },
                { q: '¿Las ganancias en cripto tributan en Argentina?', a: 'Sí. Bajo la legislación vigente, las ganancias por la venta de criptomonedas están gravadas por el Impuesto a las Ganancias para residentes argentinos. La tasa y el mecanismo de declaración pueden variar. Consultá a un contador especializado en activos digitales para tu situación específica.' },
                { q: '¿Puedo usar una planilla de cálculo para trackear cripto?', a: 'Podés, pero con limitaciones importantes: los precios no se actualizan automáticamente, calcular el tipo de cambio implícito de cada operación es manual, y la vista consolidada con otros activos requiere trabajo extra. Para portafolios con más de 10 operaciones mensuales, una herramienta especializada ahorra horas de trabajo y elimina errores de cálculo.' },
            ]},
        ],
    },

    'alpha-financiero-que-es': {
        title: 'Qué es el Alpha Financiero y Cómo Medís si Realmente Superás al Mercado',
        description: 'El alpha mide el exceso de retorno de tu portafolio respecto a su benchmark ajustado por riesgo. Sin calcularlo, no podés saber si tus decisiones agregan valor o si simplemente tomás más riesgo.',
        keywords: ['alpha financiero', 'qué es el alpha', 'alpha portafolio', 'superar al mercado inversiones', 'alpha beta portafolio', 'jensen alpha', 'exceso de retorno portafolio', 'benchmark inversiones argentina'],
        date: '29 Abr 2026',
        dateISO: '2026-04-29T00:00:00Z',
        category: 'Métricas de Riesgo',
        accentColor: 'blue',
        subtitle: 'Decir "le gané al mercado" sin calcular el alpha es como decir "corrí rápido" sin medir el tiempo. El alpha es la única métrica que separa habilidad de suerte.',
        blocks: [
            { t: 'h2', text: '¿Qué Mide Exactamente el Alpha?' },
            { t: 'p', html: 'El <strong>alpha (α)</strong> es la diferencia entre el retorno que obtuvo tu portafolio y el retorno que <em>debería haber obtenido</em> dado el nivel de riesgo que asumiste. Si tomaste más riesgo que el mercado (beta > 1) y obtuviste más retorno, no generaste alpha: solo obtuviste la recompensa esperable por ese riesgo adicional.' },
            { t: 'p', html: 'Alpha positivo significa que superaste al mercado <strong>después de ajustar por riesgo</strong>. Es la prueba de que tus decisiones de selección de activos —o tu timing de mercado— aportaron valor real, no solo exposición a beta. En finanzas profesionales, el alpha es el Santo Grial: la mayoría de los gestores activos no lo generan de forma consistente.' },
            { t: 'h2', text: 'La Fórmula del Alpha de Jensen' },
            { t: 'formula', formula: 'α = Rp − [Rf + β × (Rm − Rf)]', description: 'Donde Rp = retorno del portafolio, Rf = tasa libre de riesgo, β = beta del portafolio, Rm = retorno del mercado (benchmark). El término entre corchetes es el retorno esperado según el CAPM dado el nivel de riesgo del portafolio.' },
            { t: 'h2', text: 'El Rol del Beta en el Cálculo' },
            { t: 'p', html: 'Para calcular el alpha necesitás primero calcular el <strong>beta</strong> de tu portafolio. El beta mide cuánto se mueve tu portafolio por cada movimiento del mercado. Un beta de 1.3 significa que cuando el mercado sube 10%, tu portafolio típicamente sube 13% —y cuando cae 10%, cae 13%.' },
            { t: 'p', html: 'Si tu portafolio tiene beta 1.3 y obtuvo un retorno del 18% cuando el mercado subió 12%, tu retorno esperado era 12% × 1.3 = 15.6%. Tu alpha = 18% − 15.6% = <strong>+2.4%</strong>. Generaste valor real más allá del riesgo asumido.' },
            { t: 'h2', text: 'Alpha Real vs Alpha Aparente: Los Errores Más Comunes' },
            { t: 'ul', items: [
                '<strong>No elegir el benchmark correcto:</strong> si tenés un portafolio de acciones argentinas y usás el S&P 500 como benchmark, el alpha no mide nada útil. El benchmark tiene que ser representativo del universo de inversión del portafolio.',
                '<strong>Período demasiado corto:</strong> el alpha calculado sobre 3 o 6 meses puede ser completamente aleatorio. Se necesitan al menos 3 años de datos para que el alpha sea estadísticamente significativo.',
                '<strong>Ignorar la tasa libre de riesgo local:</strong> en Argentina, la "tasa libre de riesgo" no es la Fed Funds Rate. Es la tasa de un plazo fijo o Lecap, que puede ser sustancialmente diferente y cambia el cálculo.',
                '<strong>Confundir alpha con retorno absoluto:</strong> un portafolio con +40% de retorno puede tener alpha negativo si el benchmark subió 50%. El retorno absoluto sin contexto de benchmark no dice nada sobre la calidad de las decisiones.',
            ]},
            { t: 'h2', text: 'Cuándo es Razonable Buscar Alpha' },
            { t: 'p', html: 'La <strong>Hipótesis de Mercados Eficientes</strong> (Eugene Fama, Premio Nobel 2013) sostiene que en mercados desarrollados y líquidos, el alpha consistente es imposible porque toda información pública ya está descontada en los precios. La mayoría de los estudios académicos confirma que más del 90% de los fondos activos no generan alpha neto de comisiones a largo plazo.' },
            { t: 'p', html: 'El mercado argentino, por su menor eficiencia informativa, mayor volatilidad y acceso asimétrico a información, puede ofrecer más oportunidades de alpha que los mercados desarrollados. Pero para medirlo, necesitás un sistema de <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Qué es la gobernanza de capital"><strong>gobernanza de capital</strong></a> que registre cada decisión con su tesis original —sin eso, no podés distinguir alpha de suerte.' },
            { t: 'callout', title: 'Medí tu Alpha en PRAGMA.investments', body: 'PRAGMA.investments calcula el alpha y beta de tu portafolio contra el benchmark que elijas, en tiempo real. Sabé exactamente si tus decisiones agregan valor o si estás pagando por exposición al mercado que conseguirías gratis con un ETF.', cta: { href: '/herramientas/calculadora-riesgo-portafolio', label: 'Ver calculadora' } },
            { t: 'faq', items: [
                { q: '¿Es posible generar alpha consistentemente como inversor individual?', a: 'Es difícil pero no imposible, especialmente en mercados menos eficientes como el argentino. La clave es tener una tesis de inversión clara, mantener un registro disciplinado de decisiones, y calcular el alpha regularmente para distinguir habilidad de suerte. Sin medición, no hay mejora posible.' },
                { q: '¿Qué benchmark uso para medir el alpha de mi portafolio argentino?', a: 'Depende de la composición de tu portafolio. Para acciones locales: el índice Merval o S&P Merval. Para CEDEARs: el S&P 500 o un ETF equivalente. Para bonos: un índice de bonos soberanos. Para portafolios mixtos: construí un benchmark ponderado que refleje tu asset allocation objetivo.' },
                { q: '¿El alpha de un mes es suficiente para evaluar mi estrategia?', a: 'No. Un mes de alpha positivo puede ser completamente aleatorio. Los estudios estadísticos requieren al menos 36 períodos (meses) para que el alpha sea estadísticamente significativo. Para evaluar tu estrategia, mirá el alpha acumulado a 12 y 36 meses, no el de un período puntual.' },
            ]},
        ],
    },

    'tracker-de-portafolio-argentina': {
        title: 'Tracker de Portafolio para Argentina: Por Qué las Herramientas Globales No Funcionan',
        description: 'Los trackers de portafolio globales no entienden la brecha cambiaria, los CEDEARs, el MEP ni la inflación argentina. Conocé qué necesita una herramienta de seguimiento de inversiones diseñada para el mercado local.',
        keywords: ['tracker de portafolio argentina', 'seguimiento de inversiones argentina', 'portafolio de inversiones argentina', 'herramienta portafolio acciones argentina', 'tracker CEDEARs', 'tracker bonos argentinos', 'gestión portafolio argentina', 'app inversiones argentina'],
        date: '6 May 2026',
        dateISO: '2026-05-06T00:00:00Z',
        category: 'Estrategia',
        accentColor: 'emerald',
        subtitle: 'Yahoo Finance, Google Finance y Personal Capital fueron diseñados para el inversor americano. En Argentina, son herramientas incompletas para un problema de alta complejidad.',
        blocks: [
            { t: 'h2', text: 'Por Qué las Herramientas Globales Fallan en Argentina' },
            { t: 'p', html: 'Un tracker de portafolio genérico resuelve bien el problema americano: comprar acciones en NYSE/NASDAQ, valuadas en USD, comparadas contra el S&P 500. El inversor argentino tiene un problema estructuralmente diferente que esas herramientas no contemplan.' },
            { t: 'ul', items: [
                '<strong>Múltiples tipos de cambio:</strong> la misma acción puede valer diferente medida en ARS, USD oficial, USD MEP o USD CCL. El tracker tiene que manejar esta multicapa.',
                '<strong>CEDEARs con ratio de conversión:</strong> un CEDEAR de Apple no es una acción de Apple: tiene un ratio (ej. 10:1) y cotiza con una prima/descuento que el tracker debe conocer.',
                '<strong>Inflación como benchmark real:</strong> un portafolio que rindió 80% anual en ARS con inflación del 130% <em>perdió</em> en términos reales. El tracker tiene que medirlo.',
                '<strong>Instrumentos locales sin cobertura global:</strong> AL30, GD30, Lecaps, FCI de money market —instrumentos que no existen en ninguna base de datos global.',
                '<strong>Operaciones complejas:</strong> MEP, cauciones, suscripciones a FCI tienen lógica de registro diferente a una compra simple de acciones.',
            ]},
            { t: 'h2', text: 'Las 5 Funciones Clave de un Tracker para Argentina' },
            { t: 'table', headers: ['Función', 'Por qué es necesaria', '¿Herramientas globales?'], rows: [
                ['Valuación multi-divisa', 'ARS, USD MEP y CCL simultáneos', '❌ Solo USD oficial'],
                ['Precios de CEDEARs locales', 'ByMA data con ratio aplicado', '❌ Precio NYSE sin ratio'],
                ['Bonos soberanos argentinos', 'TIR, duración, precio sucio/limpio', '❌ No indexados'],
                ['Benchmark inflacionario', 'Comparar contra IPC y UVA', '❌ No disponible'],
                ['Tesis de inversión por activo', 'Bitácora de decisiones', '❌ Solo precio/cantidad'],
            ]},
            { t: 'h2', text: 'El Error de Usar Excel como Tracker' },
            { t: 'p', html: 'La solución más común para el inversor argentino es una <a href="/comparativas/por-que-excel-no-alcanza" title="Por qué Excel no alcanza para trackear inversiones">hoja de cálculo</a>. Es flexible y gratis, pero tiene tres límites críticos: los precios no se actualizan en tiempo real, la lógica de tipos de cambio hay que construirla manualmente (y suele romperse), y no existe mecanismo para registrar la <em>razón</em> detrás de cada decisión.' },
            { t: 'p', html: 'Sin el "por qué" registrado, el tracker se convierte en un repositorio de resultados sin poder aprender de ellos. Un portafolio que subió 60% no te dice si fue por una buena tesis, por suerte, o por asumir un riesgo excesivo que podrías haber evitado.' },
            { t: 'h2', text: 'Gobernanza de Capital: Más que Solo Tracking' },
            { t: 'p', html: 'La diferencia entre un tracker y una plataforma de <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Qué es la gobernanza de capital"><strong>gobernanza de capital</strong></a> es la trazabilidad de las decisiones. Trackear es saber <em>cuánto tenés</em>. Gobernar es saber <em>por qué tomaste cada decisión</em> y si fue coherente con tu estrategia.' },
            { t: 'p', html: 'Para medir si realmente generás <a href="/blog/alpha-financiero-que-es" title="Qué es el alpha financiero"><strong>alpha</strong></a> o si simplemente tenés suerte, necesitás ambas cosas: datos de precio (tracking) y registro de tesis (gobernanza). Sin las dos capas, el análisis es incompleto.' },
            { t: 'h2', text: 'Qué Métricas Debe Mostrar tu Tracker' },
            { t: 'ul', items: [
                '<strong><a href="/blog/como-calcular-maximum-drawdown" title="Maximum Drawdown: qué es y cómo calcularlo">Maximum Drawdown</a>:</strong> la peor caída histórica de tu portafolio. Crítico para evaluar resistencia ante escenarios adversos.',
                '<strong><a href="/blog/sharpe-ratio-que-es-como-calcularlo" title="Ratio de Sharpe: qué es">Ratio de Sharpe y Sortino</a>:</strong> rendimiento ajustado por riesgo. Sin estas métricas no podés comparar estrategias con diferentes niveles de riesgo.',
                '<strong>Alpha vs benchmark:</strong> ¿cuánto de tu rendimiento viene de tus decisiones versus de simplemente estar en el mercado?',
                '<strong>Exposición por divisa y geografía:</strong> cuánto de tu patrimonio está en ARS, USD, activos locales vs internacionales.',
                '<strong>Concentración de riesgo:</strong> ninguna posición debería representar más del 20-25% del portafolio sin una tesis muy sólida que lo justifique.',
            ]},
            { t: 'callout', title: 'PRAGMA.investments: Tracker Diseñado para Argentina', body: 'Precios en tiempo real de ByMA, Cryptos y mercados globales. Valuación en ARS, USD MEP y CCL. Métricas de riesgo automáticas. Bitácora de tesis obligatoria. Todo en un solo lugar.', cta: { href: '/comparativas', label: 'Comparar con alternativas' } },
            { t: 'faq', items: [
                { q: '¿Puedo usar Personal Capital o Lunch Money para mi portafolio argentino?', a: 'Personal Capital y herramientas similares están diseñadas para el sistema financiero americano. No tienen datos de ByMA, no entienden los tipos de cambio argentinos y no pueden importar CEDEARs con su ratio correcto. Podés usarlas para activos internacionales (ETFs, acciones NYSE) pero no para el componente local de tu portafolio.' },
                { q: '¿Cada cuánto debo revisar mi tracker de portafolio?', a: 'Para inversores de largo plazo: una revisión semanal de precios y mensual de métricas de riesgo es suficiente. Revisar el portafolio diariamente aumenta la probabilidad de tomar decisiones impulsivas. La revisión mensual de métricas (Sharpe, MDD, alpha) te da señales de alerta estructurales sin el ruido del precio diario.' },
                { q: '¿Vale la pena pagar por un tracker de portafolio?', a: 'Depende del tamaño y complejidad de tu portafolio. Para portafolios menores a USD 5.000 con pocos activos, una planilla puede ser suficiente. Para portafolios más grandes o con activos en múltiples mercados, el tiempo que perdés manteniendo una planilla (y los errores de cálculo) justifican ampliamente el costo de una herramienta especializada.' },
            ]},
        ],
    },

    'privacy-first-fintech-argentina': {
        title: 'Privacy-First en Fintech Argentina: Por Qué Importa Quién Guarda tus Datos Financieros',
        description: 'Los datos financieros son los más sensibles que existen. Conocé qué significa una arquitectura privacy-first en fintech, qué preguntas hacerle a cada herramienta y por qué la privacidad debería ser un criterio de selección.',
        keywords: ['privacidad fintech argentina', 'privacy first fintech', 'seguridad datos financieros', 'protección datos inversiones', 'fintech privacidad', 'datos portafolio seguridad', 'fintech argentina seguridad', 'plataforma inversiones privada'],
        date: '13 May 2026',
        dateISO: '2026-05-13T00:00:00Z',
        category: 'Estrategia',
        accentColor: 'blue',
        subtitle: 'Tu portafolio de inversiones revela más sobre vos que tu historial médico. ¿Sabés exactamente qué datos guarda la herramienta que usás, dónde los almacena y quién tiene acceso?',
        blocks: [
            { t: 'h2', text: 'Por Qué los Datos Financieros Son los Más Sensibles' },
            { t: 'p', html: 'Un historial médico revela tus enfermedades. Un historial financiero revela <em>todo lo demás</em>: cuánto ganás, cuánto gastás, en qué invertís, cuánto riesgo tomás, cuándo tenés miedo y cuándo tenés confianza. Revela tus hábitos, tus prioridades, tus errores y tus aciertos. Es un perfil psicológico y económico completo.' },
            { t: 'p', html: 'En Argentina, donde la inestabilidad macroeconómica hace que las decisiones de inversión sean especialmente personales y en muchos casos privadas por razones legítimas, confiar datos financieros a una plataforma no es una decisión trivial. Requiere entender exactamente qué se almacena, cómo y bajo qué condiciones puede ser accedido o compartido.' },
            { t: 'h2', text: 'Qué Significa Arquitectura Privacy-First' },
            { t: 'p', html: 'Una plataforma <strong>privacy-first</strong> diseña su arquitectura desde cero con la privacidad como restricción técnica, no como feature opcional. Esto implica decisiones concretas:' },
            { t: 'ul', items: [
                '<strong>Mínima recolección de datos:</strong> solo se almacena lo estrictamente necesario para que el servicio funcione. Sin datos de comportamiento vendidos a terceros, sin tracking de navegación interno.',
                '<strong>Encriptación en reposo y en tránsito:</strong> los datos financieros deben estar encriptados tanto cuando viajan entre cliente y servidor como cuando están almacenados en base de datos.',
                '<strong>Row-Level Security (RLS):</strong> la base de datos debe estar configurada para que un usuario solo pueda acceder a sus propios datos —incluso a nivel de base de datos, no solo a nivel de aplicación.',
                '<strong>Sin monetización de datos:</strong> el modelo de negocio no puede depender de vender o compartir datos de usuarios con terceros. Si el producto es gratis, los datos son el producto.',
                '<strong>Derecho al borrado:</strong> el usuario debe poder eliminar su cuenta y todos sus datos de forma permanente y verificable.',
            ]},
            { t: 'h2', text: 'Las Preguntas que Deberías Hacerle a Cualquier Fintech' },
            { t: 'table', headers: ['Pregunta', 'Respuesta deseable', 'Señal de alerta'], rows: [
                ['¿Dónde están alojados los datos?', 'Servidores en región conocida con certificación', 'Sin información disponible'],
                ['¿Quién tiene acceso a mis datos?', 'Solo el usuario + equipo técnico con auditoría', '"Podemos compartir con socios"'],
                ['¿Vendés datos a terceros?', 'No, nunca', 'Silencio o términos ambiguos'],
                ['¿Qué pasa si cierro mi cuenta?', 'Borrado permanente y verificable', 'Retención por "períodos legales"'],
                ['¿Cómo está encriptada la base de datos?', 'AES-256 en reposo + TLS en tránsito + RLS', 'Sin especificaciones técnicas'],
            ]},
            { t: 'h2', text: 'El Riesgo de las Herramientas "Gratuitas"' },
            { t: 'p', html: 'Las herramientas fintech gratuitas tienen que monetizar de alguna forma. Los modelos más comunes son: publicidad (requieren datos de comportamiento), venta de leads a brokers o aseguradoras (tus datos van a terceros), o freemium agresivo (el acceso gratuito es deliberadamente inferior para forzar la conversión).' },
            { t: 'p', html: 'Ninguno de estos modelos es inherentemente malo, pero es importante entenderlos. Una plataforma de <a href="/blog/tracker-de-portafolio-argentina" title="Tracker de portafolio para Argentina">seguimiento de portafolio</a> gratuita que conoce exactamente cuánto capital tenés, en qué instrumentos, y cuándo operás, tiene información suficiente para venderte (o vender tu perfil a alguien que te venderá) productos financieros.' },
            { t: 'h2', text: 'Privacidad y Gobernanza de Capital No Son Opuestas' },
            { t: 'p', html: 'Un sistema de <a href="/blog/por-que-inversores-pierden-sin-gobernanza" title="Qué es la gobernanza de capital"><strong>gobernanza de capital</strong></a> requiere registrar mucha información sobre tus decisiones financieras. Eso es incompatible con la privacidad solo si el sistema está mal diseñado. Un sistema privacy-first puede ofrecerte toda la trazabilidad y auditoría que necesitás <em>sin compartir esos datos con nadie más</em>.' },
            { t: 'p', html: 'La clave es que los datos que registrás —tus tesis, tus operaciones, tus métricas de riesgo— te sirvan exclusivamente a vos para tomar mejores decisiones, sin que se conviertan en insumo para el modelo de negocio de la plataforma.' },
            { t: 'callout', title: 'PRAGMA.investments: Privacy by Design', body: 'Tus datos financieros viven en tu cuenta exclusivamente. Encriptación en reposo y en tránsito. Row-Level Security a nivel de base de datos. Sin publicidad, sin venta de datos, sin compartir con terceros. El modelo de negocio es la suscripción, no tus datos.', cta: { href: '/pricing', label: 'Ver planes' } },
            { t: 'faq', items: [
                { q: '¿Cómo sé si una fintech realmente implementa RLS en su base de datos?', a: 'Podés preguntarlo directamente al equipo técnico. Una fintech seria debería poder explicarte que usa Row-Level Security (en el caso de Supabase/PostgreSQL) o políticas equivalentes. Si la respuesta es vaga o no saben de qué hablás, es una señal de alerta. PRAGMA.investments usa RLS nativo de PostgreSQL/Supabase en todas las tablas.' },
                { q: '¿Es legal en Argentina que una fintech venda mis datos financieros?', a: 'La Ley 25.326 de Protección de Datos Personales (y su marco regulatorio actualizado) requiere consentimiento expreso para el tratamiento de datos sensibles, que incluyen los datos patrimoniales. Sin embargo, muchas plataformas incluyen ese consentimiento en los términos y condiciones que nadie lee. Revisá siempre la política de privacidad antes de registrarte.' },
                { q: '¿La encriptación de la base de datos protege contra hackeos?', a: 'La encriptación en reposo protege los datos si alguien accede físicamente al servidor o a los archivos de la base de datos. La encriptación en tránsito (TLS/HTTPS) protege los datos mientras viajan. Pero la mayor fuente de brechas de seguridad no es la encriptación: son las políticas de acceso mal configuradas (falta de RLS) o credenciales comprometidas. Una arquitectura segura necesita las tres capas.' },
            ]},
        ],
    },
}

// ─── Static params & metadata ──────────────────────────────────────────────────
export async function generateStaticParams() {
    return Object.keys(posts).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = posts[slug]
    if (!post) return {}
    return {
        title: post.title,
        description: post.description,
        alternates: { canonical: `/blog/${slug}` },
        keywords: post.keywords,
        openGraph: {
            type: 'article',
            title: post.title,
            description: post.description,
            url: `/blog/${slug}`,
            publishedTime: post.dateISO,
            modifiedTime: post.dateISO,
            authors: ['PRAGMA.investments'],
            tags: post.keywords,
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.description,
        },
    }
}

// ─── Content renderer ──────────────────────────────────────────────────────────
// Clases completas por acento: Tailwind no genera clases armadas interpoladas en template strings
const ACCENT_CLASSES = {
    emerald: {
        category: 'text-emerald-400',
        selection: 'selection:bg-emerald-500/30',
        links: '[&_:is(p,li)_a]:text-emerald-300 [&_:is(p,li)_a]:bg-emerald-500/10 [&_:is(p,li)_a]:border-emerald-500/30 hover:[&_:is(p,li)_a]:bg-emerald-500/20 hover:[&_:is(p,li)_a]:border-emerald-500/50',
        ctaBox: 'border-emerald-500/30 shadow-emerald-900/5',
        ctaLink: 'text-emerald-400 hover:text-emerald-300',
    },
    orange: {
        category: 'text-orange-400',
        selection: 'selection:bg-orange-500/30',
        links: '[&_:is(p,li)_a]:text-orange-300 [&_:is(p,li)_a]:bg-orange-500/10 [&_:is(p,li)_a]:border-orange-500/30 hover:[&_:is(p,li)_a]:bg-orange-500/20 hover:[&_:is(p,li)_a]:border-orange-500/50',
        ctaBox: 'border-orange-500/30 shadow-orange-900/5',
        ctaLink: 'text-orange-400 hover:text-orange-300',
    },
    blue: {
        category: 'text-blue-400',
        selection: 'selection:bg-blue-500/30',
        links: '[&_:is(p,li)_a]:text-blue-300 [&_:is(p,li)_a]:bg-blue-500/10 [&_:is(p,li)_a]:border-blue-500/30 hover:[&_:is(p,li)_a]:bg-blue-500/20 hover:[&_:is(p,li)_a]:border-blue-500/50',
        ctaBox: 'border-blue-500/30 shadow-blue-900/5',
        ctaLink: 'text-blue-400 hover:text-blue-300',
    },
    violet: {
        category: 'text-violet-400',
        selection: 'selection:bg-violet-500/30',
        links: '[&_:is(p,li)_a]:text-violet-300 [&_:is(p,li)_a]:bg-violet-500/10 [&_:is(p,li)_a]:border-violet-500/30 hover:[&_:is(p,li)_a]:bg-violet-500/20 hover:[&_:is(p,li)_a]:border-violet-500/50',
        ctaBox: 'border-violet-500/30 shadow-violet-900/5',
        ctaLink: 'text-violet-400 hover:text-violet-300',
    },
} as const
type Accent = keyof typeof ACCENT_CLASSES

function renderBlock(block: Block, index: number, accent: Accent) {
    switch (block.t) {
        case 'h2':
            return <h2 key={index} className="text-2xl md:text-3xl mt-16 mb-6 font-bold text-white tracking-tight">{block.text}</h2>
        case 'h3':
            return <h3 key={index} className="text-xl mt-12 mb-4 font-bold text-white tracking-tight">{block.text}</h3>
        case 'p':
            return <p key={index} className="mb-8 text-[17px] md:text-lg leading-[1.85] text-zinc-300" dangerouslySetInnerHTML={{ __html: block.html }} />
        case 'ul':
            return (
                <ul key={index} className="mb-10 space-y-4 list-none pl-0">
                    {block.items.map((item, i) => (
                        <li key={i} className="text-[17px] md:text-lg leading-[1.85] text-zinc-300 relative pl-6 before:content-[''] before:absolute before:left-1 before:top-[14px] before:w-1.5 before:h-1.5 before:bg-zinc-500 before:rounded-full" dangerouslySetInnerHTML={{ __html: item }} />
                    ))}
                </ul>
            )
        case 'formula':
            return (
                <div key={index} className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl p-6 md:p-8 my-10 font-mono shadow-lg shadow-black/20">
                    <div className="text-white text-sm md:text-base font-semibold mb-3">{block.formula}</div>
                    <div className="text-zinc-400 text-sm font-sans leading-relaxed">{block.description}</div>
                </div>
            )
        case 'table':
            return (
                <div key={index} className="scroll-fade-x my-10 border border-zinc-800 rounded-xl">
                    <table className="w-full text-sm border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-zinc-900/80 border-b border-zinc-800">
                                {block.headers.map((h, i) => (
                                    <th key={i} className="p-4 text-left text-zinc-300 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {block.rows.map((row, ri) => (
                                <tr key={ri} className="hover:bg-zinc-900/40 transition-colors">
                                    {row.map((cell, ci) => (
                                        <td key={ci} className="p-4 text-zinc-400 leading-relaxed">{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
        case 'callout':
            return (
                <div key={index} className={`bg-zinc-900/40 border ${ACCENT_CLASSES[accent].ctaBox} p-8 rounded-2xl my-12 shadow-lg`}>
                    <h3 className="text-xl font-bold text-white mb-3 mt-0">{block.title}</h3>
                    <p className={`text-zinc-300 text-[17px] leading-[1.8] ${block.cta ? 'mb-6' : 'mb-0'}`}>{block.body}</p>
                    {block.cta && (
                        <a
                            href={block.cta.href}
                            className={`inline-flex items-center gap-2 text-sm font-bold ${ACCENT_CLASSES[accent].ctaLink} transition-colors no-underline uppercase tracking-wide`}
                        >
                            {block.cta.label} <span className="text-lg leading-none transition-transform hover:translate-x-1">→</span>
                        </a>
                    )}
                </div>
            )
        case 'warning':
            return (
                <div key={index} className="bg-yellow-950/20 border border-yellow-600/30 p-6 md:p-8 rounded-xl my-10 flex items-start gap-4">
                    <span className="text-2xl leading-none mt-0.5">⚠️</span>
                    <p className="text-yellow-200/90 text-[17px] leading-[1.8] m-0">{block.text}</p>
                </div>
            )
        case 'faq':
            return (
                <div key={index} className="not-prose my-16">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 tracking-tight">Preguntas Frecuentes</h2>
                    <div className="space-y-5">
                        {block.items.map((item, i) => (
                            <div key={i} className="border border-zinc-800 rounded-2xl p-6 md:p-8 bg-zinc-950/50 hover:bg-zinc-900/50 transition-colors">
                                <p className="font-bold text-zinc-100 text-lg mb-3">{item.q}</p>
                                <p className="text-zinc-400 text-[17px] leading-[1.85] m-0">{item.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )
        default:
            return null
    }
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default async function BlogPost({ params }: Props) {
    const { slug } = await params
    const post = posts[slug]
    if (!post) notFound()

    const url = `https://pragma.investments/blog/${slug}`

    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.dateISO,
        dateModified: post.dateISO,
        url,
        image: {
            '@type': 'ImageObject',
            url: `https://pragma.investments/blog/${slug}/opengraph-image`,
            width: 1200,
            height: 630,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: {
            '@type': 'Person',
            '@id': 'https://pragma.investments/autor/elias-mateo',
            name: 'Elías Mateo',
            url: 'https://pragma.investments/autor/elias-mateo',
        },
        publisher: {
            '@type': 'Organization',
            name: 'PRAGMA.investments',
            logo: { '@type': 'ImageObject', url: 'https://pragma.investments/logo.png' },
        },
        inLanguage: 'es-AR',
        articleSection: post.category,
        keywords: post.keywords.join(', '),
        isAccessibleForFree: true,
    }

    const faqBlocks = post.blocks.filter(
        (b): b is { t: 'faq'; items: Array<{ q: string; a: string }> } => b.t === 'faq',
    )
    const faqSchema = faqBlocks.length > 0 ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqBlocks.flatMap(b => b.items).map(item => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
    } : null

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pragma.investments/blog' },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
    }

    const accent: Accent = post.accentColor in ACCENT_CLASSES ? (post.accentColor as Accent) : 'emerald'
    const accentClasses = ACCENT_CLASSES[accent]

    return (
        <div className={`min-h-screen bg-black text-white pt-24 pb-16 px-6 relative ${accentClasses.selection}`}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
            <AmbientGlow placement="top-right" size={600} />
            <article className="max-w-3xl mx-auto relative z-10">
                <header className="mb-12">
                    <div className="flex items-center gap-4 text-sm text-zinc-500 mb-6">
                        <span className={`${accentClasses.category} font-medium`}>{post.category}</span>
                        <span>•</span>
                        <time dateTime={post.dateISO}>{post.date}</time>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        {post.title}
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light">
                        {post.subtitle}
                    </p>
                </header>

                <div className={`
                    prose prose-invert max-w-none text-zinc-300
                    [&_strong]:text-white
                    [&_:is(p,li)_a]:relative [&_:is(p,li)_a]:inline [&_:is(p,li)_a]:font-medium [&_:is(p,li)_a]:no-underline [&_:is(p,li)_a]:border [&_:is(p,li)_a]:px-2 [&_:is(p,li)_a]:py-[2px] [&_:is(p,li)_a]:rounded-md [&_:is(p,li)_a]:transition ${accentClasses.links}
                    [&_:is(p,li)_a]:after:content-['↗'] [&_:is(p,li)_a]:after:ml-1 [&_:is(p,li)_a]:after:font-sans [&_:is(p,li)_a]:after:text-micro [&_:is(p,li)_a]:after:opacity-70
                `}>
                    {post.blocks.map((block, i) => renderBlock(block, i, accent))}
                </div>
            </article>
        </div>
    )
}
