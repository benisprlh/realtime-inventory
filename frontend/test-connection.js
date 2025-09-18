#!/usr/bin/env node

const http = require('http');

console.log('🔍 Testing Backend Connection...\n');

function testConnection() {
  return new Promise((resolve) => {
    const req = http.get('http://localhost:3000/api/retrieveSKU?sku=1019688', (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ Backend is running!');
          console.log('📡 Response:', data);
          resolve(true);
        } else {
          console.log('❌ Backend responded with status:', res.statusCode);
          resolve(false);
        }
      });
    });
    
    req.on('error', (error) => {
      console.log('❌ Cannot connect to backend');
      console.log('🔧 Error:', error.message);
      console.log('\n💡 Solutions:');
      console.log('   1. Make sure backend is running: cd .. && npm start');
      console.log('   2. Check if port 3000 is available');
      console.log('   3. Verify no firewall blocking connection');
      resolve(false);
    });
    
    req.setTimeout(5000, () => {
      console.log('⏰ Connection timeout');
      console.log('💡 Backend might be starting up, try again in a few seconds');
      req.destroy();
      resolve(false);
    });
  });
}

async function main() {
  const isConnected = await testConnection();
  
  if (isConnected) {
    console.log('\n🎉 Backend is ready! You can now start the frontend:');
    console.log('   npm start');
  } else {
    console.log('\n🚨 Backend is not ready. Please start it first:');
    console.log('   cd ..');
    console.log('   npm start');
    console.log('\n   Then run this test again:');
    console.log('   node test-connection.js');
  }
}

main();
