import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { z } from 'zod'

const alertUpdateSchema = z.object({
    target_price: z.number().positive().optional(),
    condition: z.enum(['ABOVE', 'BELOW']).optional(),
    is_active: z.boolean().optional(),
}).strict() // reject unknown keys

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

        // Validate UUID format
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return new NextResponse('Invalid ID', { status: 400 })
        }

        const { error } = await supabase
            .from('price_alerts')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id)

        if (error) {
            console.error('Supabase DELETE error:', error)
            return new NextResponse('Internal Error', { status: 500 })
        }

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

        // Validate UUID format
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return new NextResponse('Invalid ID', { status: 400 })
        }

        const body = await request.json()

        // Validate and whitelist only allowed fields
        const parsed = alertUpdateSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Invalid fields', details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { data, error } = await supabase
            .from('price_alerts')
            .update(parsed.data)
            .eq('id', id)
            .eq('user_id', user.id)
            .select()
            .single()

        if (error) {
            console.error('Supabase UPDATE error:', error)
            return new NextResponse('Internal Error', { status: 500 })
        }

        return NextResponse.json(data)
    } catch (error) {
        console.error('Error updating alert:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
