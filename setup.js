#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Budget Breeze...\n');

// Colors for console output
const colors = {
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    blue: '\x1b[34m',
    reset: '\x1b[0m'
};

const log = (message, color = 'reset') => {
    console.log(`${colors[color]}${message}${colors.reset}`);
};

const runCommand = (command, cwd = '.') => {
    try {
        log(`Running: ${command}`, 'blue');
        execSync(command, { cwd, stdio: 'inherit' });
        return true;
    } catch (error) {
        log(`Error running command: ${command}`, 'red');
        return false;
    }
};

// Check if Node.js is installed
try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' });
    log(`✅ Node.js version: ${nodeVersion.trim()}`, 'green');
} catch (error) {
    log('❌ Node.js is not installed. Please install Node.js first.', 'red');
    process.exit(1);
}

// Install frontend dependencies
log('\n📦 Installing frontend dependencies...', 'yellow');
if (!runCommand('npm install')) {
    log('❌ Failed to install frontend dependencies', 'red');
    process.exit(1);
}

// Install backend dependencies
log('\n📦 Installing backend dependencies...', 'yellow');
if (!runCommand('npm install', 'backened')) {
    log('❌ Failed to install backend dependencies', 'red');
    process.exit(1);
}

// Create .env file if it doesn't exist
const envPath = path.join('backened', '.env');
if (!fs.existsSync(envPath)) {
    log('\n📝 Creating .env file...', 'yellow');
    const envContent = `SESSION_SECRET=my_super_secret_key_123!@#
JWT_SECRET=MyVeryStrongSecret123$!
EMAIL_USER=hafsaiftakhar123@gmail.com
EMAIL_PASS=cunb nsdq qwot aryq`;

    fs.writeFileSync(envPath, envContent);
    log('✅ Created .env file with default values', 'green');
    log('⚠️  Please update the .env file with your actual credentials', 'yellow');
} else {
    log('✅ .env file already exists', 'green');
}

// Run database migrations
log('\n🗄️  Running database migrations...', 'yellow');
if (!runCommand('npm run migrate', 'backened')) {
    log('❌ Failed to run database migrations', 'red');
    process.exit(1);
}

// Check and migrate passwords if needed
log('\n🔐 Checking password migration status...', 'yellow');
if (!runCommand('npm run check-passwords', 'backened')) {
    log('⚠️  Could not check password migration status', 'yellow');
} else {
    log('✅ Password migration check completed', 'green');
}

log('\n🎉 Setup completed successfully!', 'green');
log('\nNext steps:', 'blue');
log('1. Start the backend server: cd backened && npm start', 'blue');
log('2. Start the frontend: npm start', 'blue');
log('3. Open your browser or emulator to test the app', 'blue');
log('\nFor more information, see README.md', 'blue');
