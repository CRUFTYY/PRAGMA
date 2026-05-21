import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'

const ADMIN_EMAIL = 'crufty01@gmail.com'

async function isAdmin(userEmail?: string): Promise<boolean> {
  return userEmail === ADMIN_EMAIL
}

export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const codes = await prisma.invitation_codes.findMany({
      select: {
        id: true,
        code: true,
        discount_pct: true,
        validity_months: true,
        is_active: true,
        created_at: true,
        expires_at: true,
        max_uses: true,
        used_count: true,
        description: true,
        _count: {
          select: { user_invitations: true }
        }
      },
      orderBy: { created_at: 'desc' }
    })

    return NextResponse.json(codes)
  } catch (error) {
    console.error('Error fetching invitation codes:', error)
    return NextResponse.json({ error: 'Internal Server Error', detail: String(error) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await req.json()
    const { code, discountPct, validityMonths, maxUses, expiresAt, description } = body

    if (!code || !discountPct || !validityMonths) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos: code, discountPct, validityMonths' },
        { status: 400 }
      )
    }

    const existingCode = await prisma.invitation_codes.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (existingCode) {
      return NextResponse.json(
        { error: 'El código ya existe' },
        { status: 400 }
      )
    }

    const invitationCode = await prisma.invitation_codes.create({
      data: {
        code: code.toUpperCase(),
        discount_pct: discountPct,
        validity_months: validityMonths,
        max_uses: maxUses || null,
        expires_at: expiresAt ? new Date(expiresAt) : null,
        description: description || null,
        is_active: true
      }
    })

    return NextResponse.json(invitationCode, { status: 201 })
  } catch (error) {
    console.error('Error creating invitation code:', error)
    return NextResponse.json({ error: 'Internal Server Error', detail: String(error) }, { status: 500 })
  }
}
