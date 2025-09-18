import React, { useState, useEffect } from 'react';
import { Search, Filter, Package, Plus, Minus, Edit, Eye, AlertTriangle, RefreshCw } from 'lucide-react';
import { stockAPI } from '../services/api';

const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Real product data from API
  const productSKUs = [1000006, 1000007, 1000008, 1000009, 1019688];

  useEffect(() => {
    loadProducts();
    // Auto-refresh every 15 seconds for real-time updates
    const interval = setInterval(loadProducts, 15000);
    
    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'inventory-update') {
        loadProducts();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, filterType, products]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Fetch real products from API
      const productsData = await stockAPI.retrieveManySKUs(
        productSKUs.map(sku => ({ sku }))
      );
      
      if (productsData.data && Array.isArray(productsData.data)) {
        setProducts(productsData.data);
      } else {
        console.error('Invalid API response format:', productsData);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(product => 
        (product.name && product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        product.sku.toString().includes(searchTerm)
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(product => product.type === filterType);
    }

    setFilteredProducts(filtered);
  };

  const handleProductAction = async (action, product, value = null) => {
    setActionLoading(true);
    try {
      let response;
      switch (action) {
        case 'retrieve':
          response = await stockAPI.retrieveSKU(product.sku);
          setSelectedProduct({ ...product, ...response.data });
          setShowModal(true);
          break;
        case 'update':
          response = await stockAPI.updateSKU({ sku: product.sku, quantity: value });
          await loadProducts();
          break;
        case 'increment':
          response = await stockAPI.incrementSKU({ sku: product.sku, quantity: value });
          await loadProducts();
          break;
        case 'decrement':
          response = await stockAPI.decrementSKU({ sku: product.sku, quantity: value });
          await loadProducts();
          break;
      }
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStockStatus = (quantity) => {
    if (quantity <= 5) return { status: 'critical', color: '#dc3545', icon: AlertTriangle };
    if (quantity <= 15) return { status: 'low', color: '#ffc107', icon: AlertTriangle };
    return { status: 'good', color: '#28a745', icon: Package };
  };

  const ProductCard = ({ product }) => {
    const stockStatus = getStockStatus(product.totalQuantity);
    const StatusIcon = stockStatus.icon;

    return (
      <div className="product-card" style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        border: '1px solid #e0e0e0',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        cursor: 'pointer'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ 
              background: stockStatus.color, 
              color: 'white', 
              padding: '0.5rem', 
              borderRadius: '8px',
              marginRight: '1rem'
            }}>
              <StatusIcon size={20} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', color: '#333', fontSize: '1.1rem' }}>{product.name}</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>SKU: {product.sku}</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>${product.regularPrice || product.salePrice || 'N/A'}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>{product.type || 'Product'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Package size={16} style={{ marginRight: '0.5rem', color: '#666' }} />
            <span style={{ fontWeight: 'bold', color: stockStatus.color }}>{product.totalQuantity} units</span>
          </div>
          <div style={{ 
            background: stockStatus.color, 
            color: 'white', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: '600'
          }}>
            {stockStatus.status.toUpperCase()}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className="button" 
            onClick={() => handleProductAction('retrieve', product)}
            disabled={actionLoading}
            style={{ flex: 1, minWidth: '80px' }}
          >
            <Eye size={14} style={{ marginRight: '4px' }} />
            View
          </button>
          <button 
            className="button secondary" 
            onClick={() => handleProductAction('increment', product, 10)}
            disabled={actionLoading}
            style={{ flex: 1, minWidth: '80px' }}
          >
            <Plus size={14} style={{ marginRight: '4px' }} />
            +10
          </button>
          <button 
            className="button danger" 
            onClick={() => handleProductAction('decrement', product, 5)}
            disabled={actionLoading}
            style={{ flex: 1, minWidth: '80px' }}
          >
            <Minus size={14} style={{ marginRight: '4px' }} />
            -5
          </button>
        </div>
      </div>
    );
  };

  const ProductModal = ({ product, onClose }) => {
    const [quantity, setQuantity] = useState('');
    const [actionType, setActionType] = useState('update');

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!quantity) return;

      await handleProductAction(actionType, product, parseInt(quantity));
      onClose();
    };

    if (!product) return null;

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
          maxWidth: '500px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
            <Package size={24} style={{ marginRight: '10px' }} />
            Product Details
          </h2>

          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{product.name}</h3>
            <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>SKU: {product.sku}</p>
            <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Type: {product.type || 'Product'}</p>
            <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Price: ${product.regularPrice || product.salePrice || 'N/A'}</p>
            <p style={{ margin: 0, color: '#666' }}>Current Stock: {product.totalQuantity || 0} units</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Action</label>
              <select 
                value={actionType} 
                onChange={(e) => setActionType(e.target.value)}
                style={{ width: '100%', padding: '12px', border: '2px solid #e0e0e0', borderRadius: '8px' }}
              >
                <option value="update">Set New Quantity</option>
                <option value="increment">Add Quantity</option>
                <option value="decrement">Subtract Quantity</option>
              </select>
            </div>

            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                required
                min="0"
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" className="button secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="button" disabled={actionLoading}>
                {actionLoading ? 'Processing...' : 'Update Stock'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Header with Refresh Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, color: '#333' }}>🛍️ Product Catalog</h1>
        <button 
          onClick={loadProducts}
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
        >
          <RefreshCw size={16} className={loading ? 'loading' : ''} />
          {loading ? 'Refreshing...' : 'Refresh Products'}
        </button>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={20} style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#666' 
              }} />
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 45px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={20} color="#666" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              <option value="all">All Types</option>
              <option value="Movie">Movies</option>
              <option value="Phone">Phones</option>
              <option value="Laptop">Laptops</option>
              <option value="BlackTie">Protection Plans</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {filteredProducts.map(product => (
          <ProductCard key={product.sku} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && !loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Package size={48} color="#ccc" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#666', marginBottom: '0.5rem' }}>No products found</h3>
          <p style={{ color: '#999' }}>Try adjusting your search or filter criteria</p>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading"></div>
          <p>Loading products...</p>
        </div>
      )}

      {/* Product Modal */}
      {showModal && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => {
            setShowModal(false);
            setSelectedProduct(null);
          }} 
        />
      )}
    </div>
  );
};

export default ProductCatalog;
