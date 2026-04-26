import { NextResponse } from 'next/server';
import { searchAssets } from '@/lib/market';
import { createClient } from '@/lib/supabase-server';
import { type ExchangeId } from '@/lib/exchanges';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const type = searchParams.get('type') as 'STOCK' | 'CRYPTO' | 'BOND' | null;
    const exchange = (searchParams.get('exchange') ?? 'binance') as ExchangeId;

    if (!q) return NextResponse.json([]);

    const results = await searchAssets(q, type || undefined, exchange);
    return NextResponse.json(results);
}
