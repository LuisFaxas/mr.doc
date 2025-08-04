#!/usr/bin/env node

const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const net = require('net');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

async function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port);
  });
}

async function findPort(startPort = 3000) {
  log(`\n🔍 Checking port availability...`, colors.cyan);
  
  for (let port = startPort; port < startPort + 100; port++) {
    if (await checkPort(port)) {
      return port;
    }
  }
  throw new Error('No available ports found');
}

async function killProcessOnPort(port) {
  try {
    if (process.platform === 'win32') {
      // Find the process using the port
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const lines = output.trim().split('\n');
      
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0') {
          log(`  Killing process ${pid} on port ${port}...`, colors.yellow);
          try {
            execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
          } catch (e) {}
        }
      }
    } else {
      execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore' });
    }
  } catch (e) {
    // Port might not be in use
  }
}

async function startDevelopment() {
  log('\n🚀 Starting Mr.Doc Development Environment\n', colors.bright + colors.green);
  
  // Check if port 3000 is in use
  const defaultPort = 3000;
  let port = defaultPort;
  
  if (!(await checkPort(defaultPort))) {
    log(`⚠️  Port ${defaultPort} is in use`, colors.yellow);
    
    // Ask user what to do
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const answer = await new Promise(resolve => {
      readline.question('\nOptions:\n  1) Kill the process and use port 3000\n  2) Find another available port\n  3) Cancel\n\nChoice (1/2/3): ', resolve);
    });
    readline.close();
    
    if (answer === '1') {
      await killProcessOnPort(defaultPort);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait a bit
      if (await checkPort(defaultPort)) {
        log(`✅ Port ${defaultPort} is now available`, colors.green);
        port = defaultPort;
      } else {
        log(`❌ Failed to free port ${defaultPort}, finding alternative...`, colors.red);
        port = await findPort(defaultPort + 1);
      }
    } else if (answer === '2') {
      port = await findPort(defaultPort + 1);
    } else {
      log('\n👋 Cancelled by user', colors.yellow);
      process.exit(0);
    }
  }
  
  log(`\n✅ Using port: ${port}`, colors.green);
  
  // Write port to file
  const portFile = path.join(__dirname, '..', '.port');
  fs.writeFileSync(portFile, port.toString());
  
  // Set environment variables
  process.env.PORT = port;
  process.env.BROWSER = 'none'; // Don't open browser automatically
  
  log('\n📦 Starting React development server...', colors.cyan);
  log('⚡ Starting Electron app...', colors.cyan);
  log('\n' + '='.repeat(50) + '\n', colors.bright);
  
  // Start concurrent dev servers
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const devProcess = spawn(npm, ['run', 'dev:concurrent'], {
    stdio: 'inherit',
    env: { ...process.env },
    shell: true
  });
  
  devProcess.on('error', (err) => {
    log(`\n❌ Failed to start: ${err.message}`, colors.red);
    cleanup();
    process.exit(1);
  });
  
  devProcess.on('exit', (code) => {
    cleanup();
    process.exit(code || 0);
  });
  
  // Cleanup function
  function cleanup() {
    try {
      fs.unlinkSync(portFile);
    } catch (e) {}
  }
  
  // Handle shutdown
  process.on('SIGINT', () => {
    log('\n\n🛑 Shutting down gracefully...', colors.yellow);
    cleanup();
    devProcess.kill();
    setTimeout(() => process.exit(0), 1000);
  });
  
  process.on('SIGTERM', () => {
    cleanup();
    devProcess.kill();
  });
}

// Run the script
startDevelopment().catch(err => {
  log(`\n❌ Error: ${err.message}`, colors.red);
  process.exit(1);
});