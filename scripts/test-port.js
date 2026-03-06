const net = require('net');

const host = 'db.sthxcodznhswwppiaueb.supabase.co';
const ports = [5432, 6543];

ports.forEach(port => {
    const socket = new net.Socket();
    socket.setTimeout(2000);
    socket.on('connect', () => {
        console.log(`Port ${port} is OPEN on ${host}`);
        socket.destroy();
    }).on('timeout', () => {
        console.log(`Port ${port} is CLOSED (timeout) on ${host}`);
        socket.destroy();
    }).on('error', (err) => {
        console.log(`Port ${port} is CLOSED (error: ${err.message}) on ${host}`);
    }).connect(port, host);
});
