const https = require('https');

const checks = [
    { url: 'https://api.argentinadatos.com/v1/finanzas/indices/uva/', name: 'UVA (Slash)' },
    { url: 'https://api.argentinadatos.com/v1/finanzas/indices/ipc/', name: 'IPC (Slash)' }
];


checks.forEach(({ url, name }) => {
    https.get(url, (res) => {
        let data = '';
        res.on('data', (d) => {
            if (data.length < 500) data += d;
        });
        res.on('end', () => {
            console.log(`\n=== ${name} ===`);
            console.log(`URL: ${url}`);
            console.log('Status:', res.statusCode);
            if (res.statusCode >= 300 && res.statusCode < 400) {
                console.log('Redirect to:', res.headers.location);
            } else if (res.statusCode === 200) {
                console.log('SUCCESS');
                console.log('Data Start:', data.substring(0, 100));
            }
        });
    }).on('error', (e) => {
        console.error(`Error fetching ${name}: ${e.message}`);
    });
});
