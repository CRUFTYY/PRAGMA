import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { id } = await params

        // Verify ownership
        const alert = await prisma.price_alerts.findUnique({
            where: { id }
        })

        if (!alert || alert.user_id !== user.id) {
            return new NextResponse('Not found or unauthorized', { status: 404 })
        }

        await prisma.price_alerts.delete({
            where: { id }
        })

        return new NextResponse(null, { status: 204 })
    } catch (error) {
        console.error('Error deleting alert:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { id } = await params
        const body = await request.json()

        // Verify ownership first
        const existing = await prisma.price_alerts.findUnique({
            where: { id }
        })

        if (!existing || existing.user_id !== user.id) {
            return new NextResponse('Not found', { status: 404 })
        }

        const alert = await prisma.price_alerts.update({
            where: { id },
            data: body // e.g. { is_active: false }
        })

        return NextResponse.json(alert)
    } catch (error) {
        console.error('Error updating alert:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
