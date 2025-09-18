import React, { useState } from 'react';
import { BarChart3, Plus, Minus, Package, Trash2 } from 'lucide-react';
import { stockAPI } from '../services/api';

const BatchOperations = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Form states
  const [retrieveManyForm, setRetrieveManyForm] = useState({
    products: [{ sku: '', quantity: '' }]
  });

  const [decrementManyForm, setDecrementManyForm] = useState({
    products: [{ sku: '', quantity: '' }]
  });

  const handleApiCall = async (apiCall, successMessage) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiCall();
      setResult({
        success: true,
        message: successMessage,
        data: response.data
      });
    } catch (err) {
      setError({
        success: false,
        message: err.response?.data?.error || err.message || 'An error occurred',
        data: null
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRetrieveMany = async (e) => {
    e.preventDefault();
    
    const validProducts = retrieveManyForm.products.filter(p => p.sku);
    if (validProducts.length === 0) {
      setError({ success: false, message: 'Please add at least one product with SKU', data: null });
      return;
    }

    const products = validProducts.map(p => ({ sku: parseInt(p.sku) }));

    await handleApiCall(
      () => stockAPI.retrieveManySKUs(products),
      `Retrieved information for ${products.length} product(s) successfully`
    );
  };

  const handleDecrementMany = async (e) => {
    e.preventDefault();
    
    const validProducts = decrementManyForm.products.filter(p => p.sku && p.quantity);
    if (validProducts.length === 0) {
      setError({ success: false, message: 'Please add at least one product with SKU and quantity', data: null });
      return;
    }

    const products = validProducts.map(p => ({
      sku: parseInt(p.sku),
      quantity: parseInt(p.quantity)
    }));

    await handleApiCall(
      () => stockAPI.decrementManySKUs(products),
      `Decremented quantities for ${products.length} product(s) successfully`
    );
  };

  const addProduct = (formType) => {
    if (formType === 'retrieve') {
      setRetrieveManyForm({
        ...retrieveManyForm,
        products: [...retrieveManyForm.products, { sku: '', quantity: '' }]
      });
    } else {
      setDecrementManyForm({
        ...decrementManyForm,
        products: [...decrementManyForm.products, { sku: '', quantity: '' }]
      });
    }
  };

  const removeProduct = (index, formType) => {
    if (formType === 'retrieve') {
      const newProducts = retrieveManyForm.products.filter((_, i) => i !== index);
      setRetrieveManyForm({
        ...retrieveManyForm,
        products: newProducts.length > 0 ? newProducts : [{ sku: '', quantity: '' }]
      });
    } else {
      const newProducts = decrementManyForm.products.filter((_, i) => i !== index);
      setDecrementManyForm({
        ...decrementManyForm,
        products: newProducts.length > 0 ? newProducts : [{ sku: '', quantity: '' }]
      });
    }
  };

  const updateProduct = (index, field, value, formType) => {
    if (formType === 'retrieve') {
      const newProducts = [...retrieveManyForm.products];
      newProducts[index][field] = value;
      setRetrieveManyForm({ ...retrieveManyForm, products: newProducts });
    } else {
      const newProducts = [...decrementManyForm.products];
      newProducts[index][field] = value;
      setDecrementManyForm({ ...decrementManyForm, products: newProducts });
    }
  };

  const renderProductList = (products, formType) => {
    return products.map((product, index) => (
      <div key={index} style={{ 
        display: 'flex', 
        gap: '10px', 
        alignItems: 'end', 
        marginBottom: '15px',
        padding: '15px',
        background: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #e9ecef'
      }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>SKU</label>
          <input
            type="number"
            value={product.sku}
            onChange={(e) => updateProduct(index, 'sku', e.target.value, formType)}
            placeholder="Enter SKU"
          />
        </div>
        {formType === 'decrement' && (
          <div className="form-group" style={{ flex: 1 }}>
            <label>Quantity to Decrement</label>
            <input
              type="number"
              min="1"
              value={product.quantity}
              onChange={(e) => updateProduct(index, 'quantity', e.target.value, formType)}
              placeholder="Enter quantity"
            />
          </div>
        )}
        <button
          type="button"
          className="button danger"
          onClick={() => removeProduct(index, formType)}
          style={{ padding: '12px', minWidth: 'auto' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    ));
  };

  const renderResult = () => {
    if (loading) {
      return (
        <div className="result">
          <div className="loading"></div>
          Processing batch operation...
        </div>
      );
    }

    if (error) {
      return (
        <div className="result error">
          <strong>Error:</strong> {error.message}
        </div>
      );
    }

    if (result) {
      return (
        <div className="result success">
          <strong>Success:</strong> {result.message}
          {result.data && (
            <div style={{ marginTop: '10px' }}>
              <strong>Results:</strong>
              <pre>{JSON.stringify(result.data, null, 2)}</pre>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      <div className="card">
        <h2>
          <Package size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Retrieve Multiple Products
        </h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Get information for multiple products at once by entering their SKUs.
        </p>
        
        <form onSubmit={handleRetrieveMany}>
          {renderProductList(retrieveManyForm.products, 'retrieve')}
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              type="button"
              className="button secondary"
              onClick={() => addProduct('retrieve')}
            >
              <Plus size={16} style={{ marginRight: '8px' }} />
              Add Product
            </button>
          </div>

          <button type="submit" className="button" disabled={loading}>
            <Package size={16} style={{ marginRight: '8px' }} />
            Retrieve Products
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Minus size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Decrement Multiple Products
        </h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Decrease quantities for multiple products at once. This operation will validate stock availability before decrementing.
        </p>
        
        <form onSubmit={handleDecrementMany}>
          {renderProductList(decrementManyForm.products, 'decrement')}
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              type="button"
              className="button secondary"
              onClick={() => addProduct('decrement')}
            >
              <Plus size={16} style={{ marginRight: '8px' }} />
              Add Product
            </button>
          </div>

          <button type="submit" className="button danger" disabled={loading}>
            <Minus size={16} style={{ marginRight: '8px' }} />
            Decrement Products
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <BarChart3 size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Batch Operations Info
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '8px' }}>
            <h4 style={{ color: '#1976d2', marginBottom: '10px' }}>Retrieve Multiple</h4>
            <p style={{ fontSize: '0.9rem', color: '#666' }}>
              Get current stock information for multiple products simultaneously. 
              Useful for inventory reports and bulk stock checks.
            </p>
          </div>
          <div style={{ background: '#fff3e0', padding: '15px', borderRadius: '8px' }}>
            <h4 style={{ color: '#f57c00', marginBottom: '10px' }}>Decrement Multiple</h4>
            <p style={{ fontSize: '0.9rem', color: '#666' }}>
              Decrease stock quantities for multiple products in a single operation. 
              Includes validation to prevent negative stock levels.
            </p>
          </div>
        </div>
      </div>

      {renderResult()}
    </div>
  );
};

export default BatchOperations;
