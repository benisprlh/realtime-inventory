# 🔧 Troubleshooting Guide

## Network Error Solutions

### ❌ Error: "Network Error" atau "Backend server is not running"

**Penyebab Umum:**
1. Backend server tidak berjalan
2. Port 3000 sudah digunakan oleh aplikasi lain
3. CORS configuration issue
4. Firewall blocking connection

### ✅ Solusi Step-by-Step:

#### 1. **Pastikan Backend Server Berjalan**
```bash
# Di terminal, jalankan backend server
cd ..  # Keluar dari folder frontend
npm start  # atau node dist/index.js
```

**Expected Output:**
```
Server running on port 3000
Redis connected successfully
```

#### 2. **Cek Port 3000**
```bash
# Windows
netstat -ano | findstr :3000

# Mac/Linux
lsof -i :3000
```

Jika port sudah digunakan, matikan aplikasi yang menggunakan port tersebut atau ganti port.

#### 3. **Test Backend API Manual**
Buka browser dan akses:
```
http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "data": "Server is running",
  "error": null
}
```

#### 4. **Cek Environment Variables**
Buat file `.env` di folder `frontend`:
```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_DEBUG=true
```

#### 5. **Restart Development Server**
```bash
# Stop frontend server (Ctrl+C)
# Kemudian jalankan lagi
cd frontend
npm start
```

### 🔍 Debug Steps:

#### 1. **Cek Console Browser**
Buka Developer Tools (F12) → Console tab
Cari error messages seperti:
- `ECONNREFUSED`
- `ERR_NETWORK`
- `CORS error`

#### 2. **Cek Network Tab**
Developer Tools → Network tab
Lihat apakah request ke `localhost:3000` berhasil atau gagal

#### 3. **Test API Endpoints**
```bash
# Test dengan curl
curl http://localhost:3000/api/retrieveSKU?sku=1000006

# Test dengan browser
http://localhost:3000/api/retrieveSKU?sku=1000006
```

### 🚨 Common Issues & Solutions:

#### Issue 1: "Cannot connect to backend"
**Solution:**
```bash
# Pastikan backend berjalan
cd ..  # Keluar dari frontend folder
npm run dev  # atau npm start
```

#### Issue 2: "CORS error"
**Solution:**
Backend sudah dikonfigurasi untuk CORS, pastikan tidak ada proxy atau firewall yang memblokir.

#### Issue 3: "Port 3000 already in use"
**Solution:**
```bash
# Windows - Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

#### Issue 4: "Redis connection failed"
**Solution:**
Pastikan Redis server berjalan:
```bash
# Test Redis connection
redis-cli ping
# Expected: PONG
```

### 🔄 Alternative Solutions:

#### 1. **Gunakan Mock Data (Fallback)**
Jika backend tidak bisa diakses, aplikasi akan menggunakan mock data untuk demo.

#### 2. **Ganti Port Backend**
Jika port 3000 bermasalah, ganti port di backend:
```javascript
// Di backend/src/index.ts
const PORT = process.env.PORT || 3001;  // Ganti ke 3001
```

Dan update frontend `.env`:
```env
REACT_APP_API_URL=http://localhost:3001/api
```

#### 3. **Disable CORS (Development Only)**
Jika masih ada masalah CORS, tambahkan di backend:
```javascript
app.use(cors({
  origin: '*',
  credentials: true
}));
```

### 📱 Mobile/Tablet Issues:

#### Issue: "Network request failed on mobile"
**Solution:**
1. Pastikan backend dan frontend di jaringan yang sama
2. Ganti `localhost` dengan IP address:
```env
REACT_APP_API_URL=http://192.168.1.100:3000/api
```

### 🐛 Debug Mode:

Aktifkan debug mode untuk melihat detail error:
```env
REACT_APP_DEBUG=true
```

### 📞 Still Having Issues?

1. **Check Backend Logs:**
   ```bash
   # Lihat log backend di terminal
   # Cari error messages
   ```

2. **Check Frontend Console:**
   - F12 → Console
   - Lihat error messages
   - Screenshot error untuk debugging

3. **Verify Dependencies:**
   ```bash
   # Backend
   npm install
   
   # Frontend
   cd frontend
   npm install
   ```

4. **Reset Everything:**
   ```bash
   # Stop semua server
   # Hapus node_modules
   rm -rf node_modules
   rm -rf frontend/node_modules
   
   # Install ulang
   npm install
   cd frontend && npm install
   
   # Start ulang
   npm start  # Backend
   cd frontend && npm start  # Frontend
   ```

### ✅ Success Indicators:

Aplikasi berjalan dengan baik jika:
1. ✅ Backend server running on port 3000
2. ✅ Frontend server running on port 3000 (React)
3. ✅ Connection status shows "Backend Connected"
4. ✅ No errors in browser console
5. ✅ API calls return data (not mock data)

### 🎯 Quick Test:

1. Buka `http://localhost:3000` (Frontend)
2. Lihat Connection Status di atas
3. Jika hijau = OK, jika merah = Backend tidak berjalan
4. Coba klik "Retry" button di Connection Status
