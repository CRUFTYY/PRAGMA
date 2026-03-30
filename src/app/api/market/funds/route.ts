import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

export async function GET(request: Request) {
    try {
        const supabase = await createClient();
        const { data: { session }, error: authError } = await supabase.auth.getSession();

        if (authError || !session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Import Prisma inside the function to avoid global scope issues
        const { default: prisma } = await import('@/lib/prisma');

        // Bypass TS cache if PrismaClient wasn't re-generated in the IDE
        const db = prisma as any;

        const funds = await db.investment_funds.findMany({
            where: {
                user_id: session.user.id
            },
            include: {
                assets: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        // Formatear la respuesta para que el frontend pueda procesarla fácilmente
        const formattedFunds = funds.map((fund: any) => ({
            id: fund.id,
            symbol: fund.name, // Usamos el nombre como symbol temporal para compatibilidad
            name: fund.description || 'Fondo de Inversión',
            type: 'FUND' as const,
            fundId: fund.id,
            assets: fund.assets.map((asset: any) => ({
                id: asset.id,
                symbol: asset.symbol,
                type: asset.type,
                weight: Number(asset.weight)
            }))
        }));

        return NextResponse.json(formattedFunds);

    } catch (error) {
        console.error('API /api/market/funds GET Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        const { data: { session }, error: authError } = await supabase.auth.getSession();

        if (authError || !session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, description, assets } = body;

        if (!name || !assets || !Array.isArray(assets) || assets.length === 0) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Validate percentage adds up to 100
        const totalWeight = assets.reduce((acc: number, asset: any) => acc + Number(asset.weight), 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
            return NextResponse.json({ error: 'Fund percentages must sum to 100%' }, { status: 400 });
        }

        const { default: prisma } = await import('@/lib/prisma');

        // Bypass TS cache if PrismaClient wasn't re-generated in the IDE
        const db = prisma as any;

        // Create the fund and its assets in a transaction
        const fund = await db.investment_funds.create({
            data: {
                user_id: session.user.id,
                name: name,
                description: description || 'Fondo personalizado',
                assets: {
                    create: assets.map((asset: any) => ({
                        symbol: asset.symbol,
                        type: asset.type,
                        weight: Number(asset.weight)
                    }))
                }
            },
            include: {
                assets: true
            }
        });

        return NextResponse.json({
            id: fund.id,
            symbol: fund.name,
            name: fund.description,
            type: 'FUND',
            fundId: fund.id,
            assets: fund.assets.map((asset: any) => ({
                id: asset.id,
                symbol: asset.symbol,
                type: asset.type,
                weight: Number(asset.weight)
            }))
        }, { status: 201 });

    } catch (error) {
        console.error('API /api/market/funds POST Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
