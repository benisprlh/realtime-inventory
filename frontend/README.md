# 🏪 Smart Inventory Management System

A comprehensive real-time inventory management frontend built with React, featuring advanced analytics, store locator, order management, and real-time monitoring capabilities.

## ✨ Key Features

### 📊 **Real-Time Dashboard**
- **Live Metrics**: Real-time inventory statistics and KPIs
- **Activity Feed**: Live updates on stock changes, orders, and deliveries
- **System Alerts**: Critical stock alerts and notifications
- **Performance Monitoring**: Top products and store performance

### 🛍️ **Product Catalog**
- **Advanced Search**: Search by name, SKU, or product type
- **Smart Filtering**: Filter by category, stock status, and availability
- **Stock Management**: Real-time stock updates with validation
- **Product Details**: Comprehensive product information and history

### 🗺️ **Store Locator**
- **Geographic Search**: Find products within specified radius
- **Distance Sorting**: Results sorted by proximity to user location
- **Store Information**: Complete store details, hours, and contact info
- **Navigation Integration**: Direct integration with mapping services

### 📦 **Order Management**
- **Order Tracking**: Complete order lifecycle management
- **Status Updates**: Real-time order status tracking
- **Customer Information**: Detailed customer and order data
- **Fulfillment**: Order processing and delivery management

### 📈 **Analytics & Reporting**
- **Sales Analytics**: Revenue trends and performance metrics
- **Inventory Reports**: Stock levels and turnover analysis
- **Store Performance**: Individual store metrics and comparisons
- **Customer Insights**: Customer behavior and preferences

## Tech Stack

- **React 18** - Modern React with hooks
- **Axios** - HTTP client for API communication
- **Lucide React** - Beautiful icons
- **CSS3** - Custom responsive styling

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Backend API running on `http://localhost:3000`

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Environment Configuration

Create a `.env` file in the frontend directory if you need to change the API URL:

```env
REACT_APP_API_URL=http://localhost:3000/api
```

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── StockManagement.js    # Stock management features
│   │   ├── GeographicSearch.js    # Geographic search features
│   │   └── BatchOperations.js    # Batch operation features
│   ├── services/
│   │   └── api.js                # API service layer
│   ├── App.js                     # Main application component
│   ├── index.js                   # Application entry point
│   └── index.css                  # Global styles
├── package.json
└── README.md
```

## API Integration

The frontend integrates with the following backend APIs:

### Stock Management APIs
- `GET /api/retrieveSKU` - Retrieve single product
- `POST /api/updateSKU` - Update product quantity
- `POST /api/incrementSKU` - Increment product quantity
- `POST /api/decrementSKU` - Decrement product quantity

### Geographic Search APIs
- `POST /api/inventorySearch` - Search inventory by location
- `POST /api/inventorySearchWithDistance` - Search with distance sorting

### Batch Operation APIs
- `POST /api/retrieveManySKUs` - Retrieve multiple products
- `POST /api/decrementManySKUs` - Decrement multiple products

## Features Overview

### 🎨 User Interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Clean Layout**: Modern card-based design with intuitive navigation
- **Real-time Feedback**: Loading states and error handling
- **Form Validation**: Client-side validation for better UX

### 🔧 Functionality
- **Tab Navigation**: Easy switching between different features
- **Dynamic Forms**: Add/remove products in batch operations
- **Error Handling**: Comprehensive error messages and validation
- **Result Display**: Formatted JSON responses with visual indicators

### 📱 Responsive Features
- **Mobile-first Design**: Optimized for mobile devices
- **Flexible Grid**: Adaptive layouts for different screen sizes
- **Touch-friendly**: Large buttons and touch targets

## Usage Examples

### Stock Management
1. Navigate to "Stock Management" tab
2. Enter a product SKU to retrieve information
3. Use update/increment/decrement forms as needed
4. View results in the response area

### Geographic Search
1. Navigate to "Geographic Search" tab
2. Enter product SKU and your location coordinates
3. Set search radius (in kilometers)
4. Choose between regular search or distance-sorted search
5. View available stores with quantities and distances

### Batch Operations
1. Navigate to "Batch Operations" tab
2. Add multiple products using the "Add Product" button
3. Fill in SKUs and quantities as needed
4. Execute batch retrieve or decrement operations
5. View results for all products

## Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Customization

The application uses a modular component structure, making it easy to:
- Add new features
- Modify existing functionality
- Customize styling
- Integrate additional APIs

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Redis Real-Time Inventory Management System.
