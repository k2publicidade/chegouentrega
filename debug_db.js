const net = require('net');
const fs = require('fs');
const path = require('path');

// Check .env.local
try {
    const envLocalPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envLocalPath)) {
        const envContent = fs.readFileSync(envLocalPath, 'utf8');
        const dbLine = envContent.split('\n').find(line => line.startsWith('DATABASE_URL='));
        if (dbLine) {
            console.log(".env.local configures: ", dbLine.includes('localhost') ? 'localhost' : 'remote/other');
        } else {
            console.log("DATABASE_URL not found in .env.local");
        }
    } else {
        console.log(".env.local does not exist");
    }
} catch (e) {
    console.log("Error reading .env.local:", e.message);
}

// Check .env
try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        const dbLine = envContent.split('\n').find(line => line.startsWith('DATABASE_URL='));
        if (dbLine) {
            console.log(".env configures: ", dbLine.includes('localhost') ? 'localhost' : 'remote/other');
        } else {
            console.log("DATABASE_URL not found in .env");
        }
    } else {
        console.log(".env does not exist");
    }
} catch (e) {
    console.log("Error reading .env:", e.message);
}

function checkConnection(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(2000);
        socket.on('connect', () => {
            console.log(`Success: Connected to ${host}:${port}`);
            socket.destroy();
            resolve(true);
        });
        socket.on('timeout', () => {
            console.log(`Timeout: Could not connect to ${host}:${port}`);
            socket.destroy();
            resolve(false);
        });
        socket.on('error', (err) => {
            console.log(`Error connecting to ${host}:${port}: ${err.message}`);
            resolve(false);
        });
        socket.connect(port, host);
    });
}

async function run() {
    console.log("--- Connectivity Check ---");
    console.log("Checking localhost:5432...");
    await checkConnection('localhost', 5432);
    console.log("Checking 127.0.0.1:5432...");
    await checkConnection('127.0.0.1', 5432);
}

run();
