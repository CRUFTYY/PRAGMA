import { NextResponse } from 'next/server' // turbo
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const notifications = await prisma.notifications.findMany({
            where: { user_id: user.id },
            orderBy: { created_at: 'desc' },
            take: 20 // Limit to last 20
        })

        return NextResponse.json(notifications)
    } catch (error) {
        console.error('Error fetching notifications:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { title, message, type } = await req.json()

        const notification = await prisma.notifications.create({
            data: {
                user_id: user.id,
                title,
                message,
                type: type || 'SYSTEM',
                is_read: false
            }
        })

        return NextResponse.json(notification)
    } catch (error) {
        console.error('Error creating notification:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function PATCH(req: Request) {
    // Mark as read
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { ids } = await req.json()

        await prisma.notifications.updateMany({
            where: {
                id: { in: ids },
                user_id: user.id
            },
            data: { is_read: true }
        })

        return new NextResponse('OK')
    } catch (error) {
        return new NextResponse('Internal Error', { status: 500 })
    }
}
