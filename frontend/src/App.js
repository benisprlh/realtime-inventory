import React, { useState } from 'react';
import { Package, MapPin, BarChart3, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ProductCatalog from './components/ProductCatalog';
import StoreLocator from './components/StoreLocator';
import OrderManagement from './components/OrderManagement';
import Analytics from './components/Analytics';
import ErrorBoundary from './components/ErrorBoundary';
import ConnectionStatus from './components/ConnectionStatus';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'catalog', label: 'Product Catalog', icon: Package },
    { id: 'locator', label: 'Store Locator', icon: MapPin },
    { id: 'orders', label: 'Order Management', icon: ShoppingCart },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'catalog':
        return <ProductCatalog />;
      case 'locator':
        return <StoreLocator />;
      case 'orders':
        return <OrderManagement />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="container">
        <header className="header">
          <h1>🏪 Smart Inventory Management</h1>
          <p>Real-time inventory tracking, store locator, and order fulfillment system</p>
        </header>

        <ConnectionStatus />

        <nav className="nav">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`nav-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={20} style={{ marginRight: '8px' }} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <main>
          {renderContent()}
        </main>

        <footer className="footer">
          <p>&copy; 2024 Redis Inventory Management System. Built with React & Redis.</p>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
