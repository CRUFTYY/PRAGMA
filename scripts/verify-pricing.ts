import { fetchExchangeRates } from '../src/lib/exchange';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function testPricing() {
    console.log('--- Pricing Verification (TS) ---');

    // 1. Fetch from DB
    const { data: priceSetting, error } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'SUBSCRIPTION_PRICE_USD')
        .single();

    if (error) {
        console.error('DB Error:', error.message);
        return;
    }

    const priceUsd = parseFloat(priceSetting.value);
    console.log('Price in DB (USD):', priceUsd);

    // 2. Fetch Rates
    const rates = await fetchExchangeRates();
    const blueRate = rates['blue'];
    console.log('Current Blue Rate:', blueRate);

    // 3. Calculate
    const finalArs = Math.round(priceUsd * blueRate);
    console.log('Final Calculated ARS:', finalArs);

    console.log('\nLogic would use:', finalArs, 'ARS');
}

testPricing().catch(console.error);
