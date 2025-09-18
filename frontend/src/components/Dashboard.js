import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Package, AlertTriangle, MapPin, ShoppingCart, Users, DollarSign, RefreshCw } from 'lucide-react';
import { stockAPI, geographicAPI } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockItems: 0,
    totalStores: 11,
    activeOrders: 0,
    revenue: 0,
    topProducts: []
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadDashboardData();
    // Auto-refresh every 10 seconds for real-time updates
    const interval = setInterval(loadDashboardData, 10000);
    
    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'inventory-update') {
        loadDashboardData();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get real data from API
      const [productsResponse, storesResponse] = await Promise.all([
        stockAPI.retrieveManySKUs([
          { sku: 1000006 },
          { sku: 1000007 },
          { sku: 1000008 },
          { sku: 1000009 },
          { sku: 1019688 }
        ]),
        geographicAPI.inventorySearch({
          sku: 1000006,
          searchRadiusInKm: 1000,
          userLocation: { latitude: 42.880230, longitude: -78.878738 }
        })
      ]);

      const products = productsResponse.data || [];
      const stores = storesResponse.data || [];
      
      // Calculate stats from real data
      const totalProducts = products.length;
      const lowStockItems = products.filter(p => p.totalQuantity <= 15).length;
      const totalStores = stores.length;
      
      // Get top products by quantity
      const topProducts = products
        .sort((a, b) => b.totalQuantity - a.totalQuantity)
        .slice(0, 3)
        .map(product => ({
          sku: product.sku,
          name: product.name,
          quantity: product.totalQuantity,
          sales: Math.floor(Math.random() * 20) // Simulated sales data
        }));

      const stats = {
        totalProducts,
        lowStockItems,
        totalStores,
        activeOrders: Math.floor(Math.random() * 50) + 20, // Simulated
        revenue: Math.floor(Math.random() * 100000) + 50000, // Simulated
        topProducts
      };

      // Generate activity based on real data
      const recentActivity = [
        { id: 1, type: 'inventory', message: `Stock updated: ${products[0]?.name || 'Product'} (${products[0]?.totalQuantity || 0} units)`, time: '2 minutes ago', status: 'success' },
        { id: 2, type: 'stock', message: `Low stock alert: ${products.find(p => p.totalQuantity <= 15)?.name || 'Product'} (${products.find(p => p.totalQuantity <= 15)?.totalQuantity || 0} units left)`, time: '5 minutes ago', status: 'warning' },
        { id: 3, type: 'delivery', message: `Order delivered to ${stores[0]?.storeId || 'store'}`, time: '12 minutes ago', status: 'completed' },
        { id: 4, type: 'inventory', message: `Stock updated: ${products[1]?.name || 'Product'} (+${Math.floor(Math.random() * 50)} units)`, time: '1 hour ago', status: 'success' }
      ];

      const alerts = [
        { id: 1, type: 'critical', message: `Critical: ${products.find(p => p.totalQuantity <= 10)?.name || 'Product'} stock below 10 units`, store: 'Buffalo, NY' },
        { id: 2, type: 'warning', message: `Warning: ${products.find(p => p.totalQuantity <= 20 && p.totalQuantity > 10)?.name || 'Product'} running low`, store: 'Rochester, NY' },
        { id: 3, type: 'info', message: `Info: New shipment arrived at ${stores[0]?.storeId || 'store'}`, store: 'New York City' }
      ];

      setStats(stats);
      setRecentActivity(recentActivity);
      setAlerts(alerts);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Set default values if API fails
      setStats({
        totalProducts: 0,
        lowStockItems: 0,
        totalStores: 0,
        activeOrders: 0,
        revenue: 0,
        topProducts: []
      });
      setRecentActivity([]);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, color = '#667eea' }) => (
    <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', border: '1px solid #e0e0e0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ background: color, padding: '0.5rem', borderRadius: '8px', color: 'white' }}>
          <Icon size={24} />
        </div>
        {trend && (
          <div style={{ display: 'flex', alignItems: 'center', color: trend > 0 ? '#28a745' : '#dc3545' }}>
            {trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span style={{ marginLeft: '0.25rem', fontSize: '0.9rem' }}>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <h3 style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0 0 0.5rem 0', color: '#333' }}>{value}</h3>
      <p style={{ color: '#666', margin: 0, fontSize: '0.9rem' }}>{title}</p>
    </div>
  );

  const ActivityItem = ({ activity }) => (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      padding: '1rem', 
      background: '#f8f9fa', 
      borderRadius: '8px', 
      marginBottom: '0.5rem',
      border: '1px solid #e9ecef'
    }}>
      <div style={{ 
        background: activity.status === 'warning' ? '#ffc107' : 
                   activity.status === 'success' ? '#28a745' : 
                   activity.status === 'completed' ? '#17a2b8' : '#6c757d',
        color: 'white',
        padding: '0.5rem',
        borderRadius: '50%',
        marginRight: '1rem',
        minWidth: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {activity.type === 'order' && <ShoppingCart size={16} />}
        {activity.type === 'stock' && <Package size={16} />}
        {activity.type === 'delivery' && <MapPin size={16} />}
        {activity.type === 'inventory' && <TrendingUp size={16} />}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ margin: '0 0 0.25rem 0', fontWeight: '600' }}>{activity.message}</p>
        <p style={{ margin: 0, color: '#666', fontSize: '0.8rem' }}>{activity.time}</p>
      </div>
    </div>
  );

  const AlertItem = ({ alert }) => (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      padding: '1rem', 
      background: alert.type === 'critical' ? '#f8d7da' : 
                 alert.type === 'warning' ? '#fff3cd' : '#d1ecf1',
      borderRadius: '8px', 
      marginBottom: '0.5rem',
      border: `1px solid ${alert.type === 'critical' ? '#f5c6cb' : 
                          alert.type === 'warning' ? '#ffeaa7' : '#bee5eb'}`
    }}>
      <AlertTriangle 
        size={20} 
        color={alert.type === 'critical' ? '#dc3545' : 
               alert.type === 'warning' ? '#ffc107' : '#17a2b8'} 
        style={{ marginRight: '1rem' }}
      />
      <div style={{ flex: 1 }}>
        <p style={{ margin: '0 0 0.25rem 0', fontWeight: '600' }}>{alert.message}</p>
        <p style={{ margin: 0, color: '#666', fontSize: '0.8rem' }}>Store: {alert.store}</p>
      </div>
    </div>
  );

  return (
    <div>
      {/* Header with Refresh Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, color: '#333' }}>📊 Dashboard Overview</h1>
        <button 
          onClick={loadDashboardData}
          disabled={loading}
          style={{
            background: '#667eea',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            if (!loading) {
              e.target.style.background = '#5a6fd8';
              e.target.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseOut={(e) => {
            if (!loading) {
              e.target.style.background = '#667eea';
              e.target.style.transform = 'translateY(0)';
            }
          }}
        >
          <RefreshCw size={16} className={loading ? 'loading' : ''} />
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard 
          title="Total Products" 
          value={stats.totalProducts.toLocaleString()} 
          icon={Package} 
          trend={5.2}
          color="#667eea"
        />
        <StatCard 
          title="Low Stock Items" 
          value={stats.lowStockItems} 
          icon={AlertTriangle} 
          trend={-12.3}
          color="#dc3545"
        />
        <StatCard 
          title="Active Stores" 
          value={stats.totalStores} 
          icon={MapPin} 
          trend={0}
          color="#28a745"
        />
        <StatCard 
          title="Active Orders" 
          value={stats.activeOrders} 
          icon={ShoppingCart} 
          trend={8.7}
          color="#ffc107"
        />
        <StatCard 
          title="Revenue (Today)" 
          value={`$${stats.revenue.toLocaleString()}`} 
          icon={DollarSign} 
          trend={15.4}
          color="#17a2b8"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Recent Activity */}
        <div className="card">
          <h2 style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
            <TrendingUp size={24} style={{ marginRight: '10px' }} />
            Recent Activity
          </h2>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {recentActivity.map(activity => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <h2 style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
            <AlertTriangle size={24} style={{ marginRight: '10px' }} />
            System Alerts
          </h2>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {alerts.map(alert => (
              <AlertItem key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="card">
        <h2 style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
          <Package size={24} style={{ marginRight: '10px' }} />
          Top Performing Products
        </h2>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {stats.topProducts.map((product, index) => (
            <div key={product.sku} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: '#f8f9fa',
              borderRadius: '8px',
              border: '1px solid #e9ecef'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ 
                  background: '#667eea', 
                  color: 'white', 
                  padding: '0.5rem', 
                  borderRadius: '50%', 
                  marginRight: '1rem',
                  minWidth: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold'
                }}>
                  {index + 1}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#333' }}>{product.name}</h4>
                  <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>SKU: {product.sku}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', color: '#28a745' }}>{product.quantity} units</div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>{product.sales} sold today</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="loading"></div>
          <p>Loading dashboard data...</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
