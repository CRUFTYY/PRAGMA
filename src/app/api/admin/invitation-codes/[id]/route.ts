import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'

const ADMIN_EMAIL = 'crufty01@gmail.com'

async function isAdmin(userEmail?: string): Promise<boolean> {
  return userEmail === ADMIN_EMAIL
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await req.json()
    const { discountPct, validityMonths, maxUses, expiresAt, description, isActive } = body

    const updatedCode = await prisma.invitation_codes.update({
      where: { id },
      data: {
        ...(discountPct !== undefined && { discount_pct: discountPct }),
        ...(validityMonths !== undefined && { validity_months: validityMonths }),
        ...(maxUses !== undefined && { max_uses: maxUses }),
        ...(expiresAt !== undefined && { expires_at: expiresAt ? new Date(expiresAt) : null }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { is_active: isActive })
      }
    })

    return NextResponse.json(updatedCode)
  } catch (error) {
    console.error('Error updating invitation code:', error)
    return NextResponse.json({ error: 'Internal Server Error', detail: String(error) }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !(await isAdmin(user.email))) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    await prisma.invitation_codes.delete({
      where: { id }
    })

    return new NextResponse('Deleted', { status: 204 })
  } catch (error) {
    console.error('Error deleting invitation code:', error)
    return NextResponse.json({ error: 'Internal Server Error', detail: String(error) }, { status: 500 })
  }
}
