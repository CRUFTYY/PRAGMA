import { NextResponse } from 'next/server'
import { validateInvitationCode } from '@/lib/invitations'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json(
        { error: 'Código requerido' },
        { status: 400 }
      )
    }

    const result = await validateInvitationCode(code)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error validating invitation code:', error)
    return NextResponse.json(
      { valid: false, discountPct: 0, validityMonths: 0, error: 'Error validando código' },
      { status: 500 }
    )
  }
}
