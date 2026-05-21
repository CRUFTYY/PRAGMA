const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://sthxcodznhswwppiaueb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0aHhjb2R6bmhzd3dwcGlhdWViIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDM2Nzk0OCwiZXhwIjoyMDg1OTQzOTQ4fQ.EC9HJryKsO6gozR5kiol280b8gi_9A8leIQ-_WQQ1sI';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function debugAlex() {
    console.log('🔍 Investigando transacciones de alexisalday7@gmail.com\n');

    const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', 'alexisalday7@gmail.com')
        .single();

    if (!profile) {
        console.log('No encontré usuario');
        return;
    }

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', profile.id);

    console.log(`Total transacciones: ${transactions.length}\n`);

    transactions.forEach((tx, i) => {
        console.log(`${i + 1}. ${tx.transaction_type} ${tx.quantity} ${tx.asset_symbol}`);
    });

    // Simular cálculo de símbolos abiertos (igual a layout.tsx)
    console.log('\n--- Cálculo de símbolos abiertos ---\n');
    const symbolQtys = {};
    for (const tx of transactions) {
        const sym = tx.asset_symbol;
        if (!sym) continue;
        const qty = Number(tx.quantity) || 0;
        const type = tx.transaction_type || tx.type;
        if (type === 'BUY') symbolQtys[sym] = (symbolQtys[sym] || 0) + qty;
        else if (type === 'SELL') symbolQtys[sym] = (symbolQtys[sym] || 0) - qty;
    }

    console.log('Cantidades finales:');
    Object.entries(symbolQtys).forEach(([sym, qty]) => {
        console.log(`  ${sym}: ${qty}`);
    });

    const symbols = Object.entries(symbolQtys)
        .filter(([, qty]) => qty > 0.000001)
        .map(([sym]) => sym);

    console.log(`\nSímbolos finales para PriceProvider: [${symbols.join(', ')}]`);
}

debugAlex().catch(console.error);
