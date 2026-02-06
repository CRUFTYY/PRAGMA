
const apiKey = "d62u4r1r01qnpqnv48g0d62u4r1r01qnpqnv48gg";

if (!apiKey) {
    console.error("No API KEY found");
    process.exit(1);
}

async function debugSearch(query) {
    console.log(`\n--- Searching for: ${query} ---`);
    try {
        const url = `https://finnhub.io/api/v1/search?q=${query}&token=${apiKey}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.result) {
            data.result.slice(0, 10).forEach(item => {
                console.log(`Symbol: ${item.symbol} | Type: ${item.type} | Desc: ${item.description} | Display: ${item.displaySymbol}`);
            });
        } else {
            console.log("No results found or error in structure");
            console.log(JSON.stringify(data, null, 2));
        }
    } catch (e) {
        console.error(e);
    }
}

// Run sequentially
(async () => {
    await debugSearch("BTC");
    await debugSearch("Bitcoin");
    await debugSearch("BINANCE:BTCUSDT");
})();
