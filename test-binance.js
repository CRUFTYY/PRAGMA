const { default: DefaultYahooFinance } = require('yahoo-finance2');

const yahooFinance = new DefaultYahooFinance();

async function test() {
    console.log('🔍 Testeando transformación BINANCE:BTCUSDT...\n');

    // Simular exactamente lo que hace el endpoint
    const requestedSymbols = ['BINANCE:BTCUSDT', 'MU'];

    const yahooSymbolMap = new Map();
    const symbolsToFetch = [];

    const FIAT_CURRENCY_REGEX = /^[A-Z]{3}$/;

    for (const sym of requestedSymbols) {
        if (FIAT_CURRENCY_REGEX.test(sym)) continue;

        if (sym.startsWith('BINANCE:')) {
            const cleanSym = sym.replace('BINANCE:', '').replace(/USDT$/, '');
            const ySym = `${cleanSym}-USD`;
            yahooSymbolMap.set(ySym, sym);
            symbolsToFetch.push(ySym);
            console.log(`✅ ${sym} -> ${ySym}`);
        } else {
            yahooSymbolMap.set(sym, sym);
            symbolsToFetch.push(sym);
            console.log(`✅ ${sym} -> ${sym}`);
        }
    }

    console.log(`\nFetching: ${symbolsToFetch.join(', ')}`);

    try {
        const quotes = await yahooFinance.quote(symbolsToFetch, {}, { validateResult: false });
        const quotesArray = Array.isArray(quotes) ? quotes : [quotes];

        console.log(`\n✅ Obtuve ${quotesArray.length} resultados`);

        const results = {};
        for (const quote of quotesArray) {
            if (!quote || !quote.symbol) {
                console.log(`  ⚠️  Quote sin symbol:`, quote);
                continue;
            }

            const originalSymbol = yahooSymbolMap.get(quote.symbol) || quote.symbol;
            results[originalSymbol] = {
                regularMarketPrice: quote.regularMarketPrice,
                marketState: quote.marketState,
            };
            console.log(`  📊 ${originalSymbol}: $${quote.regularMarketPrice} (${quote.marketState})`);
        }

        console.log('\n✅ Resultado final:', JSON.stringify(results, null, 2));
    } catch (e) {
        console.error('❌ ERROR:', e.message);
        console.error(e);
    }
}

test().catch(console.error);
