/**
 * Los logos de empresas son marcas de terceros y se obtienen de servicios externos
 * (Parqet, CoinCap, etc.). Por defecto están desactivados y se muestran las iniciales
 * del ticker. Activar solo tras verificar los términos de cada proveedor y el uso de marcas.
 */
export const ASSET_LOGOS_ENABLED = process.env.NEXT_PUBLIC_ASSET_LOGOS_ENABLED === 'true'
