# Roadmap de PRAGMA.investments 🚀

Este documento contiene las ideas y propuestas de mejora para evolucionar la plataforma PRAGMA.investments hacia una solución de gestión patrimonial "Premium". Los puntos se irán implementando por módulos según sea necesario.

---

## 1. Análisis de Exposición (Exposure Analytics) 📊
*   **Módulo de Divisas:** Gráfico dinámico que separe la cartera por exposición monetaria (Moneda Dura vs. Moneda Local), permitiendo ver la cobertura contra devaluación.
*   **Distribución Sectorial:** Clasificación automática de activos por sectores (Tecnología, Energía, Salud, etc.) para detectar sobre-exposición o falta de diversificación.

## 2. Herramientas Operativas Inteligentes (Smart Tools) 🛠️
*   **Calculadora de Rebalanceo:** Herramienta para definir un "Portfolio Objetivo" (ej: 60/40) y calcular automáticamente qué comprar o vender para volver a ese equilibrio.
*   **Frontera Eficiente (Markowitz):** Análisis avanzado de riesgo-retorno basado en la volatilidad histórica de los activos actuales para sugerir optimizaciones.

## 3. Planificación y Objetivos (Planning) 🎯
*   **Metas de Patrimonio:** Tracker visual para definir metas específicas (ej: "Freedom Fund", "Reserva de Emergencia") con barras de progreso vinculadas al valor real de la cartera.
*   **Agenda de Dividendos:** Calendario proyectado con las fechas de pago confirmadas de las empresas en el portafolio.

## 4. Experiencia de Usuario & Estética (Premium UX) ✨
*   **Modo Privacidad (Ghost Mode):** Atajo global (tecla o botón) para ocultar todos los valores monetarios con desenfoque (Privacy Mask) instantáneamente.
*   **Reportes PDF Pro:** Generación de un resumen ejecutivo estético y minimalista con las métricas clave del mes listo para compartir o archivar.
*   **Smart News Feed:** Feed de noticias financieras filtrado automáticamente para mostrar solo información relevante sobre los activos que el usuario posee.


## 5. [Solo para pros, pero visible para todos]: Elección de actualización de cotizaciones.

Poder elegir cada cuántos segundos se actualiza la cotización de los activos. En rangos (1 cada x segundos) de 3,5,10,15,30,60 segundos.

## 6. Que la alerta te la envíe al gmail sin importar si estás o no en la app, ni bien el precio ejecute la orden.

## 7. mejora en el apartado de noticias, poder filtrar las noticias por empresas que tengo en mi portafolio. Filtrar por sectores, por ejemplo, tecnología, energía, salud, etc. Y también poder filtrar por noticias de acciones, bonos, criptomonedas, etc. Mejorar la UI y UX de este apartado de noticias.

## 8. añadir un apartado de bonos, poder ver los bonos que tengo en mi portafolio y poder ver los bonos que tengo en mi wishlist. Que se integre como una operación más, antes estaba compra, venta, depósito, retiro y dividendo, ahora quiero que esté compra, venta, depósito, retiro, dividendo y bonos. Los bonos deben ser un apartado muy importante, ya que es una parte fundamental para muchos portafolios.

## 9. Integrar mejor el pago de dividendos, ahora no se refleja en el portafolio, solo en el historial de operaciones. Y tampoco se agrega a al desglose de activos. 

## 10. Mejorar el apartado de "Operaciones" para que sea más intuitivo y fácil de usar. Al seleccionar criptoactivos aparece, por ejemplo "BINANCE:BTCUSDT" y no "BTC/USDT". 

## 11. En el apartado de "Operaciones" el boton de confirmar o lo que sea que diga, está completamente en blanco y no se lee, lo mismo con "Tipo Operación", donde el texto es ilegible. En este mismo apartado de "Operaciones" que se pueda también crear un Portafolio al hacer click en "Portafolio Destino" debajo del todo que la opcion sea crear un portafolio. 

## 12. Mejorar velocidad de carga de los componentes, por ejemplo: La carga del apartado de configuracion, tarda más de lo normal en cargar (1 segundo). El boton de Compartir Telemetría Anónima tarda más de lo normal en hacer la animación de que activó/desactivó (cerca de 2 segundos), hace parecer a la web lenta. Otro apartado a mejorar es la velocidad de carga del dashboard en general.

## 13. Investigar y analizar para posteriormente arreglar: La página tarde muchísimo tiempo en cargar los endpoints de todo de forma local. Al ejecutarse de forma local tarde demasiado y casi que no se pueden probar las funcionalidades de forma local, la compilacion toma demasiado tiempo y es súper lenta en todo aspecto de forma local. 

## 14. Historial y Gestión de Posiciones (Posiciones Activas e Históricas)

Añadir una sección de "Posiciones" o "Historial de Posiciones" dedicada a mostrar las posiciones activas e históricas de forma estética mediante tarjetas (cards).
*   **Tarjetas Compartibles:** Opción para generar una imagen de la posición (con el logo de pragma.investments, porcentaje de PNL y nombre del activo). Posibilidad de elegir si mostrar los saldos reales (ej. posición valorada en $500) o modo privado (solo precio de compra, precio actual y si está abierta/cerrada).
*   **Posiciones Activas e Históricas:** Diferenciar entre operaciones cerradas del historial y las que siguen abiertas (mostrando su precio promedio de compra y PNL).
*   **Cierre Rápido de Posiciones:** En las posiciones activas, incluir un botón de "Cerrar Posición" que permita cargar el precio seleccionado por el usuario o usar el precio de mercado actual consultado automáticamente a la API al momento de cerrar.

---

> [!NOTE]
> Este archivo sirve como backlog. La prioridad de cada módulo será definida por el usuario durante el desarrollo.
