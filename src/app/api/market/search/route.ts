import { NextResponse } from 'next/server';
import { searchAssets } from '@/lib/market';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const type = searchParams.get('type') as 'STOCK' | 'CRYPTO' | null;

    if (!q) return NextResponse.json([]);

    const results = await searchAssets(q, type || undefined);
    return NextResponse.json(results);
}
