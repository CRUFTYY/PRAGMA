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
        return { message: 'Código no encontrado', status: 404 }
      default:
        return { message: `Error de base de datos (${error.code}): ${error.message}`, status: 500 }
    }
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return { message: 'No se pudo conectar a la base de datos', status: 503 }
  }
  return { message: String(error), status: 500 }
}

async function isAdmin(userEmail?: string): Promise<boolean> {
  return userEmail === ADMIN_EMAIL
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const { discountPct, validityMonths, maxUses, expiresAt, description, isActive } = body

    const updatedCode = await prisma.invitation_codes.update({
      where: { id },
      data: {
        ...(discountPct !== undefined && { discount_pct: Number(discountPct) }),
        ...(validityMonths !== undefined && { validity_months: Number(validityMonths) }),
        ...(maxUses !== undefined && { max_uses: maxUses ? Number(maxUses) : null }),
        ...(expiresAt !== undefined && { expires_at: expiresAt ? new Date(expiresAt) : null }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(isActive !== undefined && { is_active: isActive })
      }
    })

    return NextResponse.json(updatedCode)
  } catch (error) {
    console.error('[PATCH /api/admin/invitation-codes/[id]]', error)
    const { message, status } = prismaErrorMessage(error)
    return NextResponse.json({ error: message }, { status })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    await prisma.invitation_codes.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/admin/invitation-codes/[id]]', error)
    const { message, status } = prismaErrorMessage(error)
    return NextResponse.json({ error: message }, { status })
  }
}
