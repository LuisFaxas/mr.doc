const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🧪 Testing Mr.Doc startup...\n');

// First, let's check what's on port 3000
const checkPort = spawn('netstat', ['-ano'], { shell: true });
let portInfo = '';

checkPort.stdout.on('data', (data) => {
  const lines = data.toString().split('\n');
  lines.forEach(line => {
    if (line.includes(':3000')) {
      portInfo += line + '\n';
    }
  });
});

checkPort.on('close', () => {
  if (portInfo) {
    console.log('📍 Port 3000 is currently in use:');
    console.log(portInfo);
  } else {
    console.log('✅ Port 3000 is available');
  }
  
  console.log('\n🚀 Starting Mr.Doc...\n');
  
  // Write "2\n" to a temp file to auto-select option 2
  const inputFile = path.join(__dirname, 'test-input.txt');
  fs.writeFileSync(inputFile, '2\n');
  
  // Start the dev process with auto-input
  const devProcess = spawn('cmd', ['/c', 'npm run dev < test-input.txt'], {
    cwd: __dirname,
    shell: true
  });
  
  let output = '';
  let errorOutput = '';
  
  devProcess.stdout.on('data', (data) => {
    const text = data.toString();
    output += text;
    console.log(text);
    
    // Check for successful startup indicators
    if (text.includes('Using port:') || text.includes('webpack compiled') || text.includes('Electron app started')) {
      console.log('\n✅ Mr.Doc is starting successfully!');
    }
  });
  
  devProcess.stderr.on('data', (data) => {
    errorOutput += data.toString();
    console.error(data.toString());
  });
  
  // Run for 30 seconds then stop
  setTimeout(() => {
    console.log('\n⏱️ Test duration complete. Stopping Mr.Doc...');
    
    // Clean up
    devProcess.kill();
    try {
      fs.unlinkSync(inputFile);
      fs.unlinkSync('.port');
    } catch (e) {}
    
    // Summary
    console.log('\n📊 Test Summary:');
    if (output.includes('Using port:')) {
      console.log('✅ Port selection worked');
    }
    if (output.includes('Starting React development server')) {
      console.log('✅ React server initiated');
    }
    if (output.includes('Starting Electron app')) {
      console.log('✅ Electron initiated');
    }
    if (errorOutput.length > 0) {
      console.log('⚠️ Some errors detected (see above)');
    } else {
      console.log('✅ No critical errors');
    }
    
    process.exit(0);
  }, 30000);
  
  devProcess.on('error', (err) => {
    console.error('❌ Failed to start:', err);
    process.exit(1);
  });
});