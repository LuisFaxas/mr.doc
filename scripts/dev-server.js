#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const { findAvailablePort } = require('./find-port');

async function startDevServer() {
  console.log('🔍 Finding available port...');
  
  try {
    const port = await findAvailablePort(3000);
    console.log(`✅ Using port: ${port}`);
    
    // Set the port environment variable
    process.env.REACT_APP_PORT = port;
    process.env.PORT = port;
    
    // Write port to a file for Electron to read
    const fs = require('fs');
    const portFile = path.join(__dirname, '..', '.port');
    fs.writeFileSync(portFile, port.toString());
    
    console.log('🚀 Starting development servers...\n');
    
    // Start the dev process with the port
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const devProcess = spawn(npm, ['run', 'dev:concurrent'], {
      stdio: 'inherit',
      env: { ...process.env, PORT: port },
      shell: true
    });
    
    devProcess.on('error', (err) => {
      console.error('Failed to start dev server:', err);
      process.exit(1);
    });
    
    devProcess.on('exit', (code) => {
      // Clean up port file
      try {
        fs.unlinkSync(portFile);
      } catch (e) {}
      
      process.exit(code);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down...');
      devProcess.kill();
      try {
        fs.unlinkSync(portFile);
      } catch (e) {}
      process.exit(0);
    });
    
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

startDevServer();