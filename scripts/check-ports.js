const net = require('net');

console.log('Checking common development ports...\n');

const ports = [3000, 3001, 3002, 8080, 8000, 5000, 4000];

async function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => {
      console.log(`❌ Port ${port} - IN USE`);
      resolve(false);
    });
    server.once('listening', () => {
      server.close();
      console.log(`✅ Port ${port} - AVAILABLE`);
      resolve(true);
    });
    server.listen(port);
  });
}

async function checkAll() {
  for (const port of ports) {
    await checkPort(port);
  }
  
  console.log('\nTo kill a process on a port:');
  console.log('  Windows: npx kill-port 3000');
  console.log('  or: netstat -ano | findstr :3000');
  console.log('      taskkill /PID [PID] /F');
}

checkAll();