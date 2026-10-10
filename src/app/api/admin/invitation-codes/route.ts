import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { ADMIN_EMAIL } from '@/lib/admin'


function prismaErrorMessage(error: unknown): { message: string; status: number } {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return { message: 'El código ya existe', status: 409 }
      case 'P2021':
        return { message: 'Tabla no encontrada — ejecutá: npx prisma db push', status: 500 }
      case 'P2025':
        return { message: 'Registro no encontrado', status: 404 }
      default:
        return { message: `Error de base de datos (${error.code}): ${error.message}`, status: 500 }
    }
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return { message: 'No se pudo conectar a la base de datos', status: 503 }
  }
  if (error instanceof Prisma.PrismaClientValidationError) {
    return { message: 'Datos inválidos enviados a la base de datos', status: 400 }
  }
  return { message: String(error), status: 500 }
}

async function isAdmin(userEmail?: string): Promise<boolean> {
  return userEmail === ADMIN_EMAIL
}

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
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
        _count: { select: { user_invitations: true } }
      },
      orderBy: { created_at: 'desc' }
    })

    return NextResponse.json(codes)
  } catch (error) {
    console.error('[GET /api/admin/invitation-codes]', error)
    const { message, status } = prismaErrorMessage(error)
    return NextResponse.json({ error: message }, { status })
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const { code, discountPct, validityMonths, maxUses, expiresAt, description } = body

    if (!code || typeof code !== 'string' || code.trim() === '') {
      return NextResponse.json({ error: 'El código es requerido' }, { status: 400 })
    }
    if (discountPct === undefined || discountPct === null || isNaN(Number(discountPct))) {
      return NextResponse.json({ error: 'El descuento debe ser un número' }, { status: 400 })
    }
    if (Number(discountPct) < 0 || Number(discountPct) > 100) {
      return NextResponse.json({ error: 'El descuento debe estar entre 0 y 100' }, { status: 400 })
    }
    if (!validityMonths || isNaN(Number(validityMonths)) || Number(validityMonths) < 1) {
      return NextResponse.json({ error: 'La duración debe ser al menos 1 mes' }, { status: 400 })
    }

    const invitationCode = await prisma.invitation_codes.create({
      data: {
        code: code.trim().toUpperCase(),
        discount_pct: Number(discountPct),
        validity_months: Number(validityMonths),
        max_uses: maxUses ? Number(maxUses) : null,
        expires_at: expiresAt ? new Date(expiresAt) : null,
        description: description?.trim() || null,
        is_active: true
      }
    })

    return NextResponse.json(invitationCode, { status: 201 })
  } catch (error) {
    console.error('[POST /api/admin/invitation-codes]', error)
    const { message, status } = prismaErrorMessage(error)
    return NextResponse.json({ error: message }, { status })
  }
}
