import React, { useState } from 'react';
import { Search, Plus, Minus, Edit, Package } from 'lucide-react';
import { stockAPI } from '../services/api';

const StockManagement = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Form states
  const [retrieveForm, setRetrieveForm] = useState({ sku: '' });
  const [updateForm, setUpdateForm] = useState({ sku: '', quantity: '' });
  const [incrementForm, setIncrementForm] = useState({ sku: '', quantity: '' });
  const [decrementForm, setDecrementForm] = useState({ sku: '', quantity: '' });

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

  const handleRetrieveSKU = async (e) => {
    e.preventDefault();
    if (!retrieveForm.sku) {
      setError({ success: false, message: 'Please enter a SKU', data: null });
      return;
    }

    await handleApiCall(
      () => stockAPI.retrieveSKU(parseInt(retrieveForm.sku)),
      'Product retrieved successfully'
    );
  };

  const handleUpdateSKU = async (e) => {
    e.preventDefault();
    if (!updateForm.sku || !updateForm.quantity) {
      setError({ success: false, message: 'Please fill in all fields', data: null });
      return;
    }

    await handleApiCall(
      () => stockAPI.updateSKU({
        sku: parseInt(updateForm.sku),
        quantity: parseInt(updateForm.quantity)
      }),
      'Product updated successfully'
    );
  };

  const handleIncrementSKU = async (e) => {
    e.preventDefault();
    if (!incrementForm.sku || !incrementForm.quantity) {
      setError({ success: false, message: 'Please fill in all fields', data: null });
      return;
    }

    await handleApiCall(
      () => stockAPI.incrementSKU({
        sku: parseInt(incrementForm.sku),
        quantity: parseInt(incrementForm.quantity)
      }),
      'Product quantity incremented successfully'
    );
  };

  const handleDecrementSKU = async (e) => {
    e.preventDefault();
    if (!decrementForm.sku || !decrementForm.quantity) {
      setError({ success: false, message: 'Please fill in all fields', data: null });
      return;
    }

    await handleApiCall(
      () => stockAPI.decrementSKU({
        sku: parseInt(decrementForm.sku),
        quantity: parseInt(decrementForm.quantity)
      }),
      'Product quantity decremented successfully'
    );
  };

  const renderResult = () => {
    if (loading) {
      return (
        <div className="result">
          <div className="loading"></div>
          Processing request...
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
              <strong>Data:</strong>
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
          <Search size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Retrieve Product Information
        </h2>
        <form onSubmit={handleRetrieveSKU}>
          <div className="form-group">
            <label htmlFor="retrieve-sku">Product SKU</label>
            <input
              id="retrieve-sku"
              type="number"
              value={retrieveForm.sku}
              onChange={(e) => setRetrieveForm({ ...retrieveForm, sku: e.target.value })}
              placeholder="Enter product SKU"
              required
            />
          </div>
          <button type="submit" className="button" disabled={loading}>
            <Search size={16} style={{ marginRight: '8px' }} />
            Retrieve Product
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Edit size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Update Product Quantity
        </h2>
        <form onSubmit={handleUpdateSKU}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="update-sku">Product SKU</label>
              <input
                id="update-sku"
                type="number"
                value={updateForm.sku}
                onChange={(e) => setUpdateForm({ ...updateForm, sku: e.target.value })}
                placeholder="Enter product SKU"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="update-quantity">New Quantity</label>
              <input
                id="update-quantity"
                type="number"
                min="0"
                value={updateForm.quantity}
                onChange={(e) => setUpdateForm({ ...updateForm, quantity: e.target.value })}
                placeholder="Enter new quantity"
                required
              />
            </div>
          </div>
          <button type="submit" className="button" disabled={loading}>
            <Edit size={16} style={{ marginRight: '8px' }} />
            Update Quantity
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Plus size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Increment Product Quantity
        </h2>
        <form onSubmit={handleIncrementSKU}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="increment-sku">Product SKU</label>
              <input
                id="increment-sku"
                type="number"
                value={incrementForm.sku}
                onChange={(e) => setIncrementForm({ ...incrementForm, sku: e.target.value })}
                placeholder="Enter product SKU"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="increment-quantity">Quantity to Add</label>
              <input
                id="increment-quantity"
                type="number"
                min="1"
                value={incrementForm.quantity}
                onChange={(e) => setIncrementForm({ ...incrementForm, quantity: e.target.value })}
                placeholder="Enter quantity to add"
                required
              />
            </div>
          </div>
          <button type="submit" className="button" disabled={loading}>
            <Plus size={16} style={{ marginRight: '8px' }} />
            Increment Quantity
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Minus size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Decrement Product Quantity
        </h2>
        <form onSubmit={handleDecrementSKU}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="decrement-sku">Product SKU</label>
              <input
                id="decrement-sku"
                type="number"
                value={decrementForm.sku}
                onChange={(e) => setDecrementForm({ ...decrementForm, sku: e.target.value })}
                placeholder="Enter product SKU"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="decrement-quantity">Quantity to Subtract</label>
              <input
                id="decrement-quantity"
                type="number"
                min="1"
                value={decrementForm.quantity}
                onChange={(e) => setDecrementForm({ ...decrementForm, quantity: e.target.value })}
                placeholder="Enter quantity to subtract"
                required
              />
            </div>
          </div>
          <button type="submit" className="button danger" disabled={loading}>
            <Minus size={16} style={{ marginRight: '8px' }} />
            Decrement Quantity
          </button>
        </form>
      </div>

      {renderResult()}
    </div>
  );
};

export default StockManagement;
