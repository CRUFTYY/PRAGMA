import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { checkIsPro } from '@/lib/pricing'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import Decimal from 'decimal.js'

// ─── Zod Validation ───────────────────────────────────────────────────────────

const createGoalSchema = z.object({
    name: z.string().min(1).max(255),
    target_amount: z.number().positive(),
    target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato YYYY-MM-DD requerido'),
})

const patchGoalSchema = z.object({
    id: z.string().uuid(),
    name: z.string().min(1).max(255).optional(),
    target_amount: z.number().positive().optional(),
    target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    is_active: z.boolean().optional(),
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function authorizeProUser() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { user: null, error: new NextResponse('Unauthorized', { status: 401 }) }

    const isPro = await checkIsPro(user.id)
    if (!isPro) {
        return {
            user: null,
            error: new NextResponse(
                JSON.stringify({ error: 'Goals es una función exclusiva del plan PRO' }),
                { status: 403, headers: { 'Content-Type': 'application/json' } }
            )
        }
    }

    return { user, error: null }
}

// ─── GET /api/goals ───────────────────────────────────────────────────────────

export async function GET() {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const goals = await (prisma as any).goals.findMany({
            where: { user_id: user!.id, is_active: true },
            orderBy: { created_at: 'desc' },
        })

        return NextResponse.json(goals)
    } catch (err) {
        console.error('[GET /api/goals]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── POST /api/goals ──────────────────────────────────────────────────────────

export async function POST(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const body = await request.json()
        const parsed = createGoalSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', issues: parsed.error.issues },
                { status: 400 }
            )
        }

        const { name, target_amount, target_date } = parsed.data

        const goal = await (prisma as any).goals.create({
            data: {
                user_id: user!.id,
                name,
                target_amount: new Decimal(target_amount),
                target_date: new Date(`${target_date}T00:00:00Z`),
                is_active: true,
            },
        })

        return NextResponse.json(goal, { status: 201 })
    } catch (err) {
        console.error('[POST /api/goals]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── PATCH /api/goals ─────────────────────────────────────────────────────────

export async function PATCH(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const body = await request.json()
        const parsed = patchGoalSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', issues: parsed.error.issues },
                { status: 400 }
            )
        }

        const { id, name, target_amount, target_date, is_active } = parsed.data

        // Verify ownership before update
        const existing = await (prisma as any).goals.findFirst({
            where: { id, user_id: user!.id },
        })
        if (!existing) {
            return NextResponse.json({ error: 'Objetivo no encontrado' }, { status: 404 })
        }

        const updateData: Record<string, any> = { updated_at: new Date() }
        if (name !== undefined) updateData.name = name
        if (target_amount !== undefined) updateData.target_amount = new Decimal(target_amount)
        if (target_date !== undefined) updateData.target_date = new Date(`${target_date}T00:00:00Z`)
        if (is_active !== undefined) updateData.is_active = is_active

        const updated = await (prisma as any).goals.update({
            where: { id },
            data: updateData,
        })

        return NextResponse.json(updated)
    } catch (err) {
        console.error('[PATCH /api/goals]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── DELETE /api/goals ────────────────────────────────────────────────────────

export async function DELETE(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id || !/^[0-9a-f-]{36}$/.test(id)) {
            return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
        }

        // Verify ownership before delete
        const existing = await (prisma as any).goals.findFirst({
            where: { id, user_id: user!.id },
        })
        if (!existing) {
            return NextResponse.json({ error: 'Objetivo no encontrado' }, { status: 404 })
        }

        // Soft delete: mark as inactive instead of hard delete
        await (prisma as any).goals.update({
            where: { id },
            data: { is_active: false, updated_at: new Date() },
        })

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('[DELETE /api/goals]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
