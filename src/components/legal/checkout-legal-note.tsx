import Link from 'next/link'
import { cn } from '@/lib/utils'

/**
 * Información precontractual que debe verse antes de pagar el Plan PRO.
 * Mantener en sync con content/legal/condiciones-venta.md.
 */
export function CheckoutLegalNote({ className }: { className?: string }) {
    const link = 'text-zinc-200 underline underline-offset-2 hover:text-white'
    return (
        <p className={cn('text-xs text-zinc-400 leading-relaxed', className)}>
            El precio está en dólares y se cobra en pesos al tipo de cambio del momento: Mercado Pago te muestra el monto final en ARS antes de confirmar.
            Se renueva automáticamente hasta que lo canceles, y podés arrepentirte dentro de los diez (10) días corridos. Al continuar aceptás las{' '}
            <Link href="/legal/condiciones-venta" className={link}>Condiciones de Contratación</Link> y la política de{' '}
            <Link href="/legal/reembolsos" className={link}>Arrepentimiento y Reembolsos</Link>.
        </p>
    )
}
