import { Metadata } from 'next'
import { notFound } from 'next/navigation'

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
function renderBlock(block: Block, index: number, accentColor: string) {
    switch (block.t) {
        case 'h2':
            return <h2 key={index}>{block.text}</h2>
        case 'h3':
            return <h3 key={index}>{block.text}</h3>
        case 'p':
            return <p key={index} dangerouslySetInnerHTML={{ __html: block.html }} />
        case 'ul':
            return (
                <ul key={index}>
                    {block.items.map((item, i) => (
                        <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
                    ))}
                </ul>
            )
        case 'formula':
            return (
                <div key={index} className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-mono">
                    <div className="text-white text-sm md:text-base font-semibold mb-2">{block.formula}</div>
                    <div className="text-zinc-400 text-sm font-sans">{block.description}</div>
                </div>
            )
        case 'table':
            return (
                <div key={index} className="overflow-x-auto my-6">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="bg-zinc-900">
                                {block.headers.map((h, i) => (
                                    <th key={i} className="p-3 text-left text-zinc-300 border border-zinc-800 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {block.rows.map((row, ri) => (
                                <tr key={ri} className="hover:bg-zinc-900/40 transition-colors">
                                    {row.map((cell, ci) => (
                                        <td key={ci} className="p-3 text-zinc-400 border border-zinc-800">{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
        case 'callout':
            return (
                <div key={index} className={`bg-zinc-900/50 border border-${accentColor}-500/20 p-6 rounded-xl my-8`}>
                    <h3 className="text-xl font-bold text-white mb-2 mt-0">{block.title}</h3>
                    <p className={`text-zinc-400 ${block.cta ? 'mb-4' : 'mb-0'}`}>{block.body}</p>
                    {block.cta && (
                        <a
                            href={block.cta.href}
                            className={`inline-flex items-center gap-2 text-sm font-semibold text-${accentColor}-400 hover:text-${accentColor}-300 transition-colors no-underline`}
                        >
                            {block.cta.label} <span>→</span>
                        </a>
                    )}
                </div>
            )
        case 'warning':
            return (
                <div key={index} className="bg-yellow-950/30 border border-yellow-600/30 p-5 rounded-xl my-6">
                    <p className="text-yellow-200/80 text-sm mb-0">⚠️ {block.text}</p>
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
            url: 'https://pragma.investments/opengraph-image',
            width: 1200,
            height: 630,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: { '@type': 'Organization', name: 'PRAGMA.investments', url: 'https://pragma.investments' },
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

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pragma.investments/blog' },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
    }

    const accentMap: Record<string, string> = {
        emerald: 'emerald',
        orange: 'orange',
        blue: 'blue',
        violet: 'violet',
    }
    const accent = accentMap[post.accentColor] ?? 'emerald'
    const glowColor = `bg-${accent}-900/10`
    const selectionColor = `selection:bg-${accent}-500/30`

    return (
        <div className={`min-h-screen bg-black text-white pt-24 pb-16 px-6 relative ${selectionColor}`}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className={`absolute top-0 right-1/4 w-[600px] h-[600px] ${glowColor} blur-[150px] rounded-full pointer-events-none`} />

            <article className="max-w-3xl mx-auto relative z-10">
                <header className="mb-12">
                    <div className="flex items-center gap-4 text-sm text-zinc-500 mb-6">
                        <span className={`text-${accent}-400 font-medium`}>{post.category}</span>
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

                <div className={`prose prose-invert prose-${accent} max-w-none text-zinc-300 leading-relaxed`}>
                    {post.blocks.map((block, i) => renderBlock(block, i, accent))}
                </div>
            </article>
        </div>
    )
}
