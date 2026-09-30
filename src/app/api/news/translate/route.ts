import { NextResponse } from 'next/server'

/**
 * Desactivado: la traducción dependía de un endpoint no oficial de Google Translate.
 * Reactivar solo con un proveedor que permita este uso y que figure en la Política de Privacidad.
 */
export async function POST() {
    return NextResponse.json({ error: 'Traducción no disponible' }, { status: 503 })
}
