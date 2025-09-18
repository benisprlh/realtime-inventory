#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Redis Inventory Management Demo...\n');

// Check if backend is running
function checkBackend() {
  return new Promise((resolve) => {
    const http = require('http');
    const req = http.get('http://localhost:3000/api/health', (res) => {
      if (res.statusCode === 200) {
        console.log('✅ Backend server is running');
        resolve(true);
      } else {
        resolve(false);
      }
    });
    
    req.on('error', () => {
      resolve(false);
    });
    
    req.setTimeout(3000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

// Start backend if not running
async function startBackend() {
  const isBackendRunning = await checkBackend();
  
  if (!isBackendRunning) {
    console.log('⚠️  Backend server not running. Starting backend...');
    
    // Check if we're in the right directory
    if (!fs.existsSync('../src/index.ts')) {
      console.log('❌ Backend source not found. Please run this script from the frontend directory.');
      console.log('   Expected structure:');
      console.log('   ├── src/ (backend)');
      console.log('   └── frontend/ (this directory)');
      process.exit(1);
    }
    
    // Start backend
    const backend = spawn('npm', ['start'], {
      cwd: '..',
      stdio: 'pipe',
      shell: true
    });
    
    backend.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('Server running') || output.includes('listening')) {
        console.log('✅ Backend server started successfully');
      }
    });
    
    backend.stderr.on('data', (data) => {
      console.error('Backend error:', data.toString());
    });
    
    // Wait a bit for backend to start
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
}

// Start frontend
function startFrontend() {
  console.log('🎨 Starting frontend development server...');
  
  const frontend = spawn('npm', ['start'], {
    stdio: 'inherit',
    shell: true
  });
  
  frontend.on('error', (error) => {
    console.error('❌ Failed to start frontend:', error);
  });
  
  // Handle cleanup
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down servers...');
    frontend.kill();
    process.exit(0);
  });
}

// Main function
async function main() {
  try {
    // Check if we're in the right directory
    if (!fs.existsSync('package.json')) {
      console.log('❌ Please run this script from the frontend directory');
      process.exit(1);
    }
    
    // Check if node_modules exists
    if (!fs.existsSync('node_modules')) {
      console.log('📦 Installing frontend dependencies...');
      const install = spawn('npm', ['install'], { stdio: 'inherit', shell: true });
      await new Promise((resolve, reject) => {
        install.on('close', (code) => {
          if (code === 0) resolve();
          else reject(new Error('npm install failed'));
        });
      });
    }
    
    // Start backend
    await startBackend();
    
    // Start frontend
    startFrontend();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
