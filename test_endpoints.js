const base = 'https://api.argentinadatos.com/v1';
const paths = [
    '/finanzas/rendimientos/bonos',
    '/finanzas/bonos',
    '/finanzas/bonos/rendimientos',
    '/finanzas/cotizaciones/bonos',
    '/cotizaciones/bonos',
    '/finanzas/tasas/bonos',
    '/finanzas/indices/bonos'
];

async function test() {
    for (const p of paths) {
        try {
            const res = await fetch(base + p);
            console.log(`Checking ${p}: Status ${res.status}`);
            if (res.ok) {
                const text = await res.text();
                console.log(`Data (first 100 chars): ${text.substring(0, 100)}`);
            }
        } catch (e) {
            console.log(`Error checking ${p}: ${e.message}`);
        }
    }
}

test();
