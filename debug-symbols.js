const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://sthxcodznhswwppiaueb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0aHhjb2R6bmhzd3dwcGlhdWViIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDM2Nzk0OCwiZXhwIjoyMDg1OTQzOTQ4fQ.EC9HJryKsO6gozR5kiol280b8gi_9A8leIQ-_WQQ1sI';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function debug() {
    console.log('🔍 Investigando transacciones por usuario...\n');

    // Get all profiles
    const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, email');

    if (profileError) {
        console.error('Error fetching profiles:', profileError);
        return;
    }

    console.log(`Encontrados ${profiles.length} usuarios:\n`);

    for (const profile of profiles) {
        console.log(`👤 ${profile.email}`);

        // Get transactions for this user
        const { data: transactions, error: txError } = await supabase
            .from('transactions')
            .select('asset_symbol, quantity, transaction_type')
            .eq('user_id', profile.id);

        if (txError) {
            console.error(`  ❌ Error fetching transactions:`, txError);
            continue;
        }

        if (!transactions || transactions.length === 0) {
            console.log('  ℹ️  Sin transacciones');
            continue;
        }

        // Calculate net quantities
        const symbolQtys = {};
        for (const tx of transactions) {
            const sym = tx.asset_symbol;
            if (!sym) continue;
            const qty = Number(tx.quantity) || 0;
            const type = tx.transaction_type || tx.type;
            if (type === 'BUY') symbolQtys[sym] = (symbolQtys[sym] || 0) + qty;
            else if (type === 'SELL') symbolQtys[sym] = (symbolQtys[sym] || 0) - qty;
        }

        // Filter only open positions
        const symbols = Object.entries(symbolQtys)
            .filter(([, qty]) => qty > 0.000001)
            .map(([sym]) => sym);

        console.log(`  📊 ${transactions.length} transacciones`);
        console.log(`  💼 Símbolos abiertos (${symbols.length}): ${symbols.join(', ') || 'ninguno'}`);
        console.log();
    }
}

debug().catch(console.error);
