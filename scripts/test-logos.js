const symbols = ['AAPL', 'YPF', 'CVX'];
const apis = [
    (sym) => `https://eodhd.com/img/logos/US/${sym}.png`,
    (sym) => `https://storage.googleapis.com/iex/api/logos/${sym}.png`,
    (sym) => `https://logo.twelvedata.com/tickers/${sym}.png`,
    (sym) => `https://s3-symbol-logo.tradingview.com/${sym}.svg`
];

async function check() {
    for (const sym of symbols) {
        console.log(`\nTesting ${sym}...`);
        for (const api of apis) {
            const url = api(sym);
            try {
                const res = await fetch(url, { method: 'HEAD' });
                console.log(`[${res.status}] ${url}`);
            } catch (e) {
                console.log(`[ERR] ${url}`);
            }
        }
    }
}
check();
