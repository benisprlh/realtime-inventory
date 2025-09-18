# 🚀 Quick Start Guide

## ⚡ Fast Setup (Recommended)

```bash
# 1. Install dependencies
npm install

# 2. Start everything (backend + frontend)
npm run demo
```

## 🔧 Manual Setup

### 1. Start Backend First
```bash
# In parent directory (where backend is)
cd ..
npm start
# Wait for "Server running on port 3000"
```

### 2. Start Frontend
```bash
# In frontend directory
cd frontend
npm install
npm start
```

## ❌ Network Error? Here's the Fix!

### Problem: "Network Error" or "Backend server is not running"

**Solution:**
1. **Check if backend is running:**
   - Open `http://localhost:3000/api/health` in browser
   - Should show: `{"data":"Server is running","error":null}`

2. **If backend not running:**
   ```bash
   cd ..  # Go to backend directory
   npm start  # Start backend
   ```

3. **If port 3000 is busy:**
   ```bash
   # Windows
   netstat -ano | findstr :3000
   taskkill /PID <PID_NUMBER> /F
   
   # Mac/Linux
   lsof -ti:3000 | xargs kill -9
   ```

## 🎯 Test the App

1. **Open:** `http://localhost:3000` (Frontend)
2. **Check:** Connection Status should be green
3. **Try:** Navigate between tabs (Dashboard, Product Catalog, etc.)

## 📱 Demo Scenarios

### Scenario 1: Product Management
1. Go to **Product Catalog**
2. Search for SKU: `1000006`
3. Click **View** to see details
4. Try **+10** or **-5** buttons

### Scenario 2: Store Locator
1. Go to **Store Locator**
2. Enter SKU: `1019688`
3. Set location: Buffalo, NY (42.880230, -78.878738)
4. Search within 100km radius

### Scenario 3: Order Management
1. Go to **Order Management**
2. View pending orders
3. Click on an order to see details
4. Try changing order status

## 🔍 Still Having Issues?

### Check These:
1. **Backend running?** → `http://localhost:3000/api/health`
2. **Frontend running?** → `http://localhost:3000` (React)
3. **Console errors?** → F12 → Console tab
4. **Network tab?** → F12 → Network tab

### Common Fixes:
```bash
# Reset everything
rm -rf node_modules
npm install
npm start
```

### Need More Help?
- See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for detailed solutions
- Check browser console for specific error messages
- Ensure Redis is running (for backend)

## ✅ Success Indicators

App is working correctly when:
- ✅ Connection Status shows "Backend Connected" (green)
- ✅ No errors in browser console
- ✅ Can navigate between tabs
- ✅ Product search returns results
- ✅ Store locator finds stores

## 🎉 You're Ready!

The app should now be running with:
- **Dashboard:** Real-time metrics and activity
- **Product Catalog:** Search and manage products
- **Store Locator:** Find products in stores
- **Order Management:** Track orders
- **Analytics:** Business insights
