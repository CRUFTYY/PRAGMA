# Inventario de imágenes, fuentes y datos de terceros

Fecha: 2026-09-30. Estado: parcial. Donde dice "sin verificar" no dispongo de una fuente que confirme la licencia o los términos; hay que verificarlo con el titular o con el proveedor.

## Archivos propios del repositorio

| Archivo | Origen | Estado |
|---------|--------|--------|
| `public/logo.svg`, `logo.png`, `logo.ico` | Logo de PRAGMA.investments | Sin verificar la autoría (se presume del titular) |
| `assets/captures/pragma-*-mockup.png` | Capturas del propio producto | Sin verificar si contienen datos o imágenes de terceros |
| `public/noise.svg` | Textura | Sin verificar origen |
| `public/file.svg`, `globe.svg`, `window.svg` | Parecen ser de la plantilla de Next.js | Sin verificar |
| `docs/archivo-no-publico/anima_mi_logo.gif` | Animación del logo | Sin verificar autoría; retirado de `public/` |
| `docs/archivo-no-publico/design_concepts.html` | Borrador de diseño | Retirado de `public/` |
| `public/googlec3b1898b8aeda6b0.html` | Verificación de Google Search Console | Se conserva |

## Bibliotecas (íconos y fuentes)

| Recurso | Licencia | Estado |
|---------|----------|--------|
| lucide-react (íconos) | ISC, con partes MIT (Feather), según el `LICENSE` instalado | Verificado en el paquete instalado |
| Inter (`next/font/google`) | No consta en el repositorio | Sin verificar; la fuente se descarga en el build y se sirve desde el propio dominio |

## Logos e imágenes obtenidos de terceros

Estado actual: desactivados por defecto (`NEXT_PUBLIC_ASSET_LOGOS_ENABLED`). Se muestran las iniciales del ticker. Al activarlos se cargan desde Parqet, CoinCap y un repositorio público de GitHub (cryptocurrency-icons). Los logos de empresas son marcas de terceros; sin verificar los términos de cada proveedor y sin criterio legal sobre el uso de marcas, no conviene activarlos. Se retiraron las llamadas a Clearbit, IEX (storage de Google) y ui-avatars.com.

Imágenes de noticias: ya no se cargan ni se muestran (derechos de editores).

## Datos de mercado

| Proveedor | Uso | Estado |
|-----------|-----|--------|
| Yahoo Finance (`yahoo-finance2`, query1/query2) | Cotizaciones | No dispongo de una fuente verificada que confirme que los términos permitan el uso comercial. Verificar. |
| Finnhub | Cotizaciones | Verificar plan y términos comerciales |
| CoinGecko, CoinCap | Cripto | Verificar términos y atribución exigida |
| DolarApi, ArgentinaDatos, exchangerate-api | Tipos de cambio e índices | Verificar términos y atribución exigida |

## Noticias

Ya no se extrae ni se muestra el cuerpo de artículos de terceros ni sus imágenes. Se muestran título, fuente, fecha, un extracto de hasta 300 caracteres y el enlace al original. La traducción automática está desactivada porque dependía de un endpoint no oficial de Google Translate. Verificar además los términos de la fuente de noticias usada en `/api/news`.
