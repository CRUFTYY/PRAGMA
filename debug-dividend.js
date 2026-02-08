const https = require('https');

const API_KEY = 'd62u4r1r01qnpqnv48g0d62u4r1r01qnpqnv48gg'; // Valid key
const symbol = 'AAPL';
const from = '2025-01-01';
const to = '2025-12-31';

const url = `https://finnhub.io/api/v1/stock/profile2?symbol=AAPL&token=${API_KEY}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (d) => {
        data += d;
    });
    res.on('end', () => {
        if (res.statusCode === 200) {
            try {
                const json = JSON.parse(data);
                console.log('Metric Keys:', Object.keys(json.metric).filter(k => k.toLowerCase().includes('date') || k.toLowerCase().includes('pay')));
                console.log('Full Metric for inspection:', JSON.stringify(json.metric, null, 2));
            } catch (e) {
                console.error('Error parsing JSON:', e.message);
                console.log('Raw:', data.substring(0, 500));
            }
        } else {
            console.error(`Error: ${res.statusCode}`);
            console.log('Data:', data);
        }
    });
}).on('error', (e) => {
    console.error(e);
});
