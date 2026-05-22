import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { checkIsPro } from '@/lib/pricing'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// ─── Zod Schemas ───────────────────────────────────────────────────────────────

const createAlertSchema = z.object({
    alert_type: z.enum(['TOTAL_VALUE', 'CONCENTRATION', 'POSITION_DRAWDOWN', 'GOAL_DEVIATION']),
    operator: z.enum(['LESS_THAN', 'GREATER_THAN', 'PERCENT_CHANGE_GREATER']),
    target_value: z.number().positive(),
    asset_symbol: z.string().max(20).optional(),
    channels: z.array(z.enum(['email', 'in_app'])).min(1),
})

const patchAlertSchema = z.object({
    id: z.string().uuid(),
    is_active: z.boolean().optional(),
    target_value: z.number().positive().optional(),
    channels: z.array(z.enum(['email', 'in_app'])).min(1).optional(),
})

// ─── Auth Gate ────────────────────────────────────────────────────────────────

async function authorizeProUser() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { user: null, error: new NextResponse('Unauthorized', { status: 401 }) }

    const isPro = await checkIsPro(user.id)
    if (!isPro) {
        return {
            user: null,
            error: new NextResponse(
                JSON.stringify({ error: 'Las alertas avanzadas son exclusivas del plan PRO' }),
                { status: 403, headers: { 'Content-Type': 'application/json' } }
            )
        }
    }
    return { user, error: null }
}

// ─── GET /api/portfolio-alerts ────────────────────────────────────────────────

export async function GET() {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const alerts = await (prisma as any).portfolio_alerts.findMany({
            where: { user_id: user!.id },
            orderBy: { created_at: 'desc' },
        })

        return NextResponse.json(alerts)
    } catch (err) {
        console.error('[GET /api/portfolio-alerts]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── POST /api/portfolio-alerts ───────────────────────────────────────────────

export async function POST(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const body = await request.json()
        const parsed = createAlertSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', issues: parsed.error.issues },
                { status: 400 }
            )
        }

        const { alert_type, operator, target_value, asset_symbol, channels } = parsed.data

        // Enforce max 10 alerts per user (prevent abuse)
        const existingCount = await (prisma as any).portfolio_alerts.count({
            where: { user_id: user!.id, is_active: true }
        })
        if (existingCount >= 10) {
            return NextResponse.json(
                { error: 'Límite de 10 alertas activas alcanzado' },
                { status: 422 }
            )
        }

        const alert = await (prisma as any).portfolio_alerts.create({
            data: {
                user_id: user!.id,
                alert_type,
                operator,
                target_value,
                asset_symbol: asset_symbol || null,
                channels: channels as any,
                is_active: true,
            },
        })

        return NextResponse.json(alert, { status: 201 })
    } catch (err) {
        console.error('[POST /api/portfolio-alerts]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── PATCH /api/portfolio-alerts ──────────────────────────────────────────────

export async function PATCH(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const body = await request.json()
        const parsed = patchAlertSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', issues: parsed.error.issues },
                { status: 400 }
            )
        }

        const { id, ...updates } = parsed.data

        // Verify ownership
        const existing = await (prisma as any).portfolio_alerts.findFirst({
            where: { id, user_id: user!.id }
        })
        if (!existing) {
            return NextResponse.json({ error: 'Alerta no encontrada' }, { status: 404 })
        }

        const updated = await (prisma as any).portfolio_alerts.update({
            where: { id },
            data: updates,
        })

        return NextResponse.json(updated)
    } catch (err) {
        console.error('[PATCH /api/portfolio-alerts]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// ─── DELETE /api/portfolio-alerts ─────────────────────────────────────────────

export async function DELETE(request: Request) {
    try {
        const { user, error } = await authorizeProUser()
        if (error) return error

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id || !/^[0-9a-f-]{36}$/.test(id)) {
            return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
        }

        // Verify ownership
        const existing = await (prisma as any).portfolio_alerts.findFirst({
            where: { id, user_id: user!.id }
        })
        if (!existing) {
            return NextResponse.json({ error: 'Alerta no encontrada' }, { status: 404 })
        }

        await (prisma as any).portfolio_alerts.delete({ where: { id } })
        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('[DELETE /api/portfolio-alerts]', err)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
