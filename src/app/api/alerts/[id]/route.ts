import { NextResponse } from 'next/server'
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

        // RLS policies in Supabase handle ownership check implicitly if configured correctly,
        // but explicit check matches previous logic.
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
        const body = await request.json()

        const { data, error } = await supabase
            .from('price_alerts')
            .update(body)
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
