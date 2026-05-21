const { default: DefaultYahooFinance } = require('yahoo-finance2');

const yahooFinance = new DefaultYahooFinance();

async function testYahoo() {
    // Símbolos de admin
    const adminSymbols = ['MELI', 'AAPL', 'MSFT'];

    // Símbolos de alexisalday7
    const otherSymbols = ['BTC-USD', 'MU'];

    // Todo junto (como lo hace el endpoint)
    const allSymbols = ['MELI', 'AAPL', 'MSFT', 'BTC-USD', 'MU'];

    console.log('🧪 Testeando Yahoo Finance...\n');

    // Test 1: Solo admin
    console.log('Test 1: Símbolos de admin (MELI, AAPL, MSFT)');
    try {
        const quotes1 = await yahooFinance.quote(['MELI', 'AAPL', 'MSFT'], {}, { validateResult: false });
        console.log('✅ OK - Obtuvo datos para:', Array.isArray(quotes1) ? quotes1.map(q => q.symbol).join(', ') : quotes1.symbol);
    } catch (e) {
        console.log('❌ ERROR:', e.message);
    }

    console.log('\nTest 2: Símbolos de alexisalday7 (BTC-USD, MU)');
    try {
        const quotes2 = await yahooFinance.quote(['BTC-USD', 'MU'], {}, { validateResult: false });
        console.log('✅ OK - Obtuvo datos para:', Array.isArray(quotes2) ? quotes2.map(q => q.symbol).join(', ') : quotes2.symbol);
    } catch (e) {
        console.log('❌ ERROR:', e.message);
    }

    console.log('\nTest 3: Todo junto (MELI, AAPL, MSFT, BTC-USD, MU)');
    try {
        const quotes3 = await yahooFinance.quote(allSymbols, {}, { validateResult: false });
        console.log('✅ OK - Obtuvo datos para:', Array.isArray(quotes3) ? quotes3.map(q => q.symbol).join(', ') : quotes3.symbol);
    } catch (e) {
        console.log('❌ ERROR:', e.message);
    }

    console.log('\nTest 4: BTC-USD solo');
    try {
        const quote4 = await yahooFinance.quote(['BTC-USD'], {}, { validateResult: false });
        console.log('✅ OK - Obtuvo datos:', quote4);
    } catch (e) {
        console.log('❌ ERROR:', e.message);
    }
}

testYahoo().catch(console.error);
