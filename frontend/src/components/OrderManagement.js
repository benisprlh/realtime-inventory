import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, Truck, CheckCircle, Clock, AlertCircle, User, MapPin, Phone } from 'lucide-react';
import { stockAPI } from '../services/api';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  // Orders will be loaded from API
  // const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadOrders();
    // Auto-refresh every 20 seconds for real-time updates
    const interval = setInterval(loadOrders, 20000);
    
    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'inventory-update') {
        loadOrders();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // For now, we'll create sample orders based on available products
      // In a real app, this would come from an orders API
      const productsResponse = await stockAPI.retrieveManySKUs([
        { sku: 1000006 },
        { sku: 1000007 },
        { sku: 1000008 },
        { sku: 1000009 },
        { sku: 1019688 }
      ]);
      
      const products = productsResponse.data || [];
      
      // Generate sample orders based on real products
      const sampleOrders = products.slice(0, 4).map((product, index) => ({
        id: `ORD-00${index + 1}`,
        customer: {
          name: ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown'][index],
          email: ['john@email.com', 'sarah@email.com', 'mike@email.com', 'lisa@email.com'][index],
          phone: ['(555) 123-4567', '(555) 234-5678', '(555) 345-6789', '(555) 456-7890'][index]
        },
        items: [{
          sku: product.sku,
          name: product.name,
          quantity: Math.floor(Math.random() * 3) + 1,
          price: product.regularPrice || product.salePrice || 0
        }],
        total: (product.regularPrice || product.salePrice || 0) * (Math.floor(Math.random() * 3) + 1),
        status: ['pending', 'processing', 'shipped', 'delivered'][index],
        store: {
          id: `01_NY_STORE_${index + 1}`,
          name: `${['Buffalo', 'Rochester', 'NYC', 'Syracuse'][index]} Store`,
          address: `${index + 1}23 Main St, ${['Buffalo', 'Rochester', 'New York', 'Syracuse'][index]}, NY`
        },
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedDelivery: new Date(Date.now() + Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Order based on real product data'
      }));
      
      setOrders(sampleOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'processing': return '#17a2b8';
      case 'shipped': return '#6f42c1';
      case 'delivered': return '#28a745';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return Clock;
      case 'processing': return Package;
      case 'shipped': return Truck;
      case 'delivered': return CheckCircle;
      case 'cancelled': return AlertCircle;
      default: return Clock;
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      // In real app, update via API
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const filteredOrders = orders.filter(order => 
    filterStatus === 'all' || order.status === filterStatus
  );

  const OrderCard = ({ order }) => {
    const StatusIcon = getStatusIcon(order.status);
    const statusColor = getStatusColor(order.status);

    return (
      <div 
        className="order-card" 
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0',
          cursor: 'pointer',
          transition: 'transform 0.2s ease'
        }}
        onClick={() => {
          setSelectedOrder(order);
          setShowModal(true);
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#333', fontSize: '1.2rem' }}>Order #{order.id}</h4>
            <p style={{ margin: '0 0 0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
              <User size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {order.customer.name}
            </p>
            <p style={{ margin: '0 0 0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
              <MapPin size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {order.store.name}
            </p>
            <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ 
              background: statusColor, 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <StatusIcon size={14} />
              {order.status.toUpperCase()}
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
              ${order.total.toFixed(2)}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Items ({order.items.length})</h5>
          {order.items.map((item, index) => (
            <div key={index} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '0.5rem 0',
              borderBottom: index < order.items.length - 1 ? '1px solid #f0f0f0' : 'none'
            }}>
              <span style={{ fontSize: '0.9rem', color: '#666' }}>
                {item.quantity}x {item.name}
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#666' }}>
            {order.status === 'delivered' && order.deliveredAt && (
              <>Delivered: {new Date(order.deliveredAt).toLocaleString()}</>
            )}
            {order.status === 'shipped' && order.trackingNumber && (
              <>Tracking: {order.trackingNumber}</>
            )}
            {order.status === 'processing' && (
              <>Estimated: {new Date(order.estimatedDelivery).toLocaleString()}</>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {order.status === 'pending' && (
              <button 
                className="button" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusUpdate(order.id, 'processing');
                }}
              >
                Process
              </button>
            )}
            {order.status === 'processing' && (
              <button 
                className="button" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusUpdate(order.id, 'shipped');
                }}
              >
                Ship
              </button>
            )}
            {order.status === 'shipped' && (
              <button 
                className="button" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusUpdate(order.id, 'delivered');
                }}
              >
                Mark Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const OrderDetailModal = ({ order, onClose }) => {
    if (!order) return null;

    const StatusIcon = getStatusIcon(order.status);
    const statusColor = getStatusColor(order.status);

    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          maxWidth: '800px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
            <ShoppingCart size={24} style={{ marginRight: '10px' }} />
            Order #{order.id}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div>
              <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Customer Information</h4>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Name:</strong> {order.customer.name}
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Email:</strong> {order.customer.email}
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Phone:</strong> {order.customer.phone}
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Order Details</h4>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Status:</strong> 
                <span style={{ 
                  color: statusColor, 
                  marginLeft: '0.5rem',
                  fontWeight: '600',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  <StatusIcon size={14} />
                  {order.status.toUpperCase()}
                </span>
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Store:</strong> {order.store.name}
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                <strong>Created:</strong> {new Date(order.createdAt).toLocaleString()}
              </p>
              {order.trackingNumber && (
                <p style={{ margin: 0, color: '#666' }}>
                  <strong>Tracking:</strong> {order.trackingNumber}
                </p>
              )}
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Order Items</h4>
            <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '1rem' }}>
              {order.items.map((item, index) => (
                <div key={index} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem 0',
                  borderBottom: index < order.items.length - 1 ? '1px solid #e9ecef' : 'none'
                }}>
                  <div>
                    <h5 style={{ margin: '0 0 0.25rem 0', color: '#333' }}>{item.name}</h5>
                    <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>SKU: {item.sku}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '600', color: '#333' }}>
                      {item.quantity} × ${item.price.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#333' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '1rem 0 0 0',
                borderTop: '2px solid #e9ecef',
                marginTop: '1rem'
              }}>
                <h4 style={{ margin: 0, color: '#333' }}>Total</h4>
                <h4 style={{ margin: 0, color: '#333' }}>${order.total.toFixed(2)}</h4>
              </div>
            </div>
          </div>

          {order.notes && (
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Notes</h4>
              <p style={{ margin: 0, color: '#666', background: '#f8f9fa', padding: '1rem', borderRadius: '8px' }}>
                {order.notes}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button className="button secondary" onClick={onClose}>
              Close
            </button>
            {order.status === 'pending' && (
              <button 
                className="button" 
                onClick={() => {
                  handleStatusUpdate(order.id, 'processing');
                  onClose();
                }}
              >
                Process Order
              </button>
            )}
            {order.status === 'processing' && (
              <button 
                className="button" 
                onClick={() => {
                  handleStatusUpdate(order.id, 'shipped');
                  onClose();
                }}
              >
                Mark as Shipped
              </button>
            )}
            {order.status === 'shipped' && (
              <button 
                className="button" 
                onClick={() => {
                  handleStatusUpdate(order.id, 'delivered');
                  onClose();
                }}
              >
                Mark as Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Filter and Stats */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', margin: 0 }}>
            <ShoppingCart size={24} style={{ marginRight: '10px' }} />
            Order Management
          </h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={{ background: '#fff3cd', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#856404' }}>{orders.filter(o => o.status === 'pending').length}</h3>
            <p style={{ margin: 0, color: '#856404', fontSize: '0.9rem' }}>Pending Orders</p>
          </div>
          <div style={{ background: '#d1ecf1', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#0c5460' }}>{orders.filter(o => o.status === 'processing').length}</h3>
            <p style={{ margin: 0, color: '#0c5460', fontSize: '0.9rem' }}>Processing</p>
          </div>
          <div style={{ background: '#d4edda', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#155724' }}>{orders.filter(o => o.status === 'delivered').length}</h3>
            <p style={{ margin: 0, color: '#155724', fontSize: '0.9rem' }}>Delivered</p>
          </div>
          <div style={{ background: '#f8d7da', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#721c24' }}>{orders.filter(o => o.status === 'cancelled').length}</h3>
            <p style={{ margin: 0, color: '#721c24', fontSize: '0.9rem' }}>Cancelled</p>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div style={{ display: 'grid', gap: '1rem' }}>
        {filteredOrders.map(order => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>

      {filteredOrders.length === 0 && !loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <ShoppingCart size={48} color="#ccc" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#666', marginBottom: '0.5rem' }}>No orders found</h3>
          <p style={{ color: '#999' }}>Try adjusting your filter criteria</p>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading"></div>
          <p>Loading orders...</p>
        </div>
      )}

      {/* Order Detail Modal */}
      {showModal && (
        <OrderDetailModal 
          order={selectedOrder} 
          onClose={() => {
            setShowModal(false);
            setSelectedOrder(null);
          }} 
        />
      )}
    </div>
  );
};

export default OrderManagement;
