
const apiKey = "d62u4r1r01qnpqnv48g0d62u4r1r01qnpqnv48gg";

if (!apiKey) {
    console.error("No API KEY found");
    process.exit(1);
}

async function debugCryptoSymbols() {
    console.log(`\n--- Fetching Binance Symbols ---`);
    try {
        const url = `https://finnhub.io/api/v1/crypto/symbol?exchange=binance&token=${apiKey}`;
        const res = await fetch(url);
        const data = await res.json();

        if (Array.isArray(data)) {
            console.log(`Total symbols found: ${data.length}`);
            data.slice(0, 10).forEach(item => {
                console.log(`Symbol: ${item.symbol} | Description: ${item.description} | Display: ${item.displaySymbol}`);
            });

            // Check for BTC match
            const btc = data.find(d => d.displaySymbol === 'BTC/USDT');
            if (btc) console.log("Found BTC/USDT:", btc);

        } else {
            console.log("No result array");
            console.log(JSON.stringify(data, null, 2));
        }
    } catch (e) {
        console.error(e);
    }
}

debugCryptoSymbols();
