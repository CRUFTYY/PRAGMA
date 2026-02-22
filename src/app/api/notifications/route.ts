import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { data: notifications, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(20)

        if (error) throw error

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

        const { data: notification, error } = await supabase
            .from('notifications')
            .insert({
                user_id: user.id,
                title,
                message,
                type: type || 'SYSTEM',
                is_read: false
            })
            .select()
            .single()

        if (error) throw error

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

        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .in('id', ids)
            .eq('user_id', user.id)

        if (error) throw error

        return new NextResponse('OK')
    } catch (error) {
        console.error('Error updating notifications:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
