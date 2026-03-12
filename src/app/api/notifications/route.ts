import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { z } from 'zod'

const patchNotificationsSchema = z.object({
    ids: z.array(z.string().uuid()).min(1).max(100),
})

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 })
    }
}

// POST removed — notifications should only be created by the system (cron/alerts),
// not by arbitrary authenticated users. This prevents phishing/spam via fake notifications.

export async function PATCH(req: Request) {
    // Mark as read
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()

        const parsed = patchNotificationsSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .in('id', parsed.data.ids)
            .eq('user_id', user.id)

        if (error) throw error

        return NextResponse.json({ status: 'OK' })
    } catch (error) {
        console.error('Error updating notifications:', error)
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 })
    }
}
