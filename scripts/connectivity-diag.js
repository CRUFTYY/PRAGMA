const fs = require('fs');
const path = require('path');

console.log('--- PRAGMA Database Diagnostic ---');
console.log('Current working directory:', process.cwd());

function checkEnvFile(filename) {
    const filePath = path.join(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
        console.log(`\nChecking ${filename}...`);
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            if (line.includes('DATABASE_URL') || line.includes('DIRECT_URL')) {
                // Mask the password for security
                const masked = line.replace(/:(.*?)@/, ':****@');
                console.log(`  Line ${index + 1}: ${masked.trim()}`);
            }
        });
    } else {
        console.log(`\n${filename} NOT FOUND`);
    }
}

checkEnvFile('.env');
checkEnvFile('.env.local');

console.log('\n--- Environment Variables (In Memory) ---');
console.log('process.env.DATABASE_URL:', process.env.DATABASE_URL ? process.env.DATABASE_URL.replace(/:(.*?)@/, ':****@') : 'UNDEFINED');
console.log('process.env.DIRECT_URL:', process.env.DIRECT_URL ? process.env.DIRECT_URL.replace(/:(.*?)@/, ':****@') : 'UNDEFINED');

console.log('\n--- Testing TCP Connectivity ---');
const net = require('net');
const host = 'db.sthxcodznhswwppiaueb.supabase.co';
const ports = [5432, 6543];

ports.forEach(port => {
    const socket = new net.Socket();
    socket.setTimeout(3000);
    socket.on('connect', () => {
        console.log(`SUCCESS: Port ${port} is reachable on ${host}`);
        socket.destroy();
    }).on('timeout', () => {
        console.log(`FAILURE: Port ${port} timed out on ${host}`);
        socket.destroy();
    }).on('error', (err) => {
        console.log(`FAILURE: Port ${port} error: ${err.message} on ${host}`);
    }).connect(port, host);
});
