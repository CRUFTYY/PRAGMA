import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const profile = await prisma.profiles.findUnique({
            where: { id: user.id },
            select: { referred_by_code: true }
        })

        return NextResponse.json({ code: profile?.referred_by_code || null })
    } catch (error) {
        console.error('Error fetching referral:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
