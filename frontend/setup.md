# 🚀 Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- Backend API running on `http://localhost:3000`

## Installation Steps

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the frontend directory:
```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_ENVIRONMENT=development
```

### 3. Start Development Server
```bash
npm start
```

### 4. Access Application
Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 Demo Scenarios

### Scenario 1: Stock Management
1. Navigate to **Product Catalog**
2. Search for product SKU: `1000006`
3. View product details and current stock
4. Update stock quantity
5. Monitor real-time changes

### Scenario 2: Store Locator
1. Navigate to **Store Locator**
2. Enter product SKU: `1019688`
3. Set your location (Buffalo, NY: 42.880230, -78.878738)
4. Search within 100km radius
5. View stores with product availability

### Scenario 3: Order Management
1. Navigate to **Order Management**
2. View pending orders
3. Process an order (change status from pending to processing)
4. Track order through fulfillment stages

### Scenario 4: Analytics
1. Navigate to **Analytics**
2. View sales trends and metrics
3. Check inventory status
4. Review top-performing products and stores

## 🔧 Development

### Available Scripts
- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Project Structure
```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Dashboard.js          # Real-time dashboard
│   │   ├── ProductCatalog.js     # Product management
│   │   ├── StoreLocator.js       # Geographic search
│   │   ├── OrderManagement.js    # Order tracking
│   │   └── Analytics.js          # Analytics & reporting
│   ├── services/
│   │   └── api.js                # API integration
│   ├── App.js                    # Main application
│   ├── index.js                  # Entry point
│   └── index.css                 # Global styles
├── package.json
└── README.md
```

## 🌟 Features Overview

### Real-Time Capabilities
- Live stock monitoring
- Real-time order updates
- Instant inventory alerts
- Dynamic dashboard metrics

### User Experience
- Responsive design (mobile-first)
- Intuitive navigation
- Real-time feedback
- Professional UI/UX

### Integration
- Full backend API integration
- Geographic search capabilities
- Order management system
- Analytics and reporting

## 🎨 Customization

### Styling
- Modern CSS with custom properties
- Responsive grid layouts
- Interactive hover effects
- Professional color scheme

### Components
- Modular React components
- Reusable UI elements
- Custom hooks for state management
- Error boundary implementation

## 📱 Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🚀 Production Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting
The `build` folder contains static files ready for deployment to:
- Netlify
- Vercel
- AWS S3
- GitHub Pages

## 🔍 Troubleshooting

### Common Issues
1. **API Connection**: Ensure backend is running on port 3000
2. **CORS Issues**: Check backend CORS configuration
3. **Environment Variables**: Verify `.env` file configuration

### Debug Mode
Enable debug logging by setting:
```env
REACT_APP_DEBUG=true
```

## 📞 Support
For issues and questions:
1. Check the console for error messages
2. Verify API endpoints are accessible
3. Ensure all dependencies are installed
4. Check browser compatibility
