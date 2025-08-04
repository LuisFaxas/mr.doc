#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Mr.Doc Setup Verification\n');

// Check Node.js version
const nodeVersion = process.version;
console.log(`✓ Node.js ${nodeVersion} detected`);
if (parseInt(nodeVersion.split('.')[0].substring(1)) < 18) {
  console.error('❌ Node.js 18+ required!');
  process.exit(1);
}

// Check npm
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
  console.log(`✓ npm ${npmVersion} detected`);
} catch (err) {
  console.error('❌ npm not found!');
  process.exit(1);
}

// Check for required files
const requiredFiles = [
  'package.json',
  'tsconfig.json',
  'src/main.ts',
  'ui/package.json',
  'ui/src/App.tsx'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✓ ${file} found`);
  } else {
    console.error(`❌ ${file} missing!`);
    allFilesExist = false;
  }
});

// Check for Windows
if (process.platform !== 'win32') {
  console.warn('⚠️  Warning: Mr.Doc is optimized for Windows. Some features may not work.');
}

// Check for admin rights
try {
  execSync('net session', { stdio: 'ignore' });
  console.log('✓ Administrator privileges detected');
} catch (err) {
  console.warn('⚠️  Warning: Not running as Administrator. Some features will be limited.');
}

// Check NVIDIA GPU
try {
  execSync('nvidia-smi', { stdio: 'ignore' });
  console.log('✓ NVIDIA GPU detected');
} catch (err) {
  console.warn('⚠️  Warning: NVIDIA GPU not detected. GPU features will be limited.');
}

// Check for node_modules
if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
  console.log('\n📦 Dependencies not installed. Run: npm install');
} else {
  console.log('✓ Dependencies installed');
}

if (!fs.existsSync(path.join(__dirname, 'ui', 'node_modules'))) {
  console.log('\n📦 UI dependencies not installed. Run: cd ui && npm install');
} else {
  console.log('✓ UI dependencies installed');
}

console.log('\n✅ Setup verification complete!');

if (allFilesExist) {
  console.log('\n🚀 Ready to run Mr.Doc:');
  console.log('   Development mode: npm run dev');
  console.log('   Build: npm run build');
  console.log('   Create installer: npm run dist');
} else {
  console.log('\n❌ Please fix the missing files before running.');
}