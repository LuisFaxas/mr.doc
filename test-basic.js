// Basic test to verify Node.js and module loading
console.log('Testing Mr.Doc setup...\n');

console.log('1. Node version:', process.version);
console.log('2. Current directory:', process.cwd());
console.log('3. Platform:', process.platform);

// Test if we can load electron
try {
    const electron = require('electron');
    console.log('4. Electron loaded successfully');
} catch (err) {
    console.log('4. ERROR: Cannot load electron -', err.message);
}

// Test if main.js exists
const fs = require('fs');
const path = require('path');

const mainPath = path.join(__dirname, 'dist', 'main.js');
if (fs.existsSync(mainPath)) {
    console.log('5. dist/main.js exists ✓');
} else {
    console.log('5. ERROR: dist/main.js not found');
}

// Test TypeScript compilation
const { execSync } = require('child_process');
try {
    console.log('\n6. Testing TypeScript compilation...');
    execSync('npx tsc --version', { stdio: 'inherit' });
    console.log('TypeScript is available ✓');
} catch (err) {
    console.log('ERROR: TypeScript not available');
}

console.log('\nSetup test complete.');