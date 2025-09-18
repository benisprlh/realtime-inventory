import React, { useState } from 'react';
import { MapPin, Search, Navigation, Globe } from 'lucide-react';
import { geographicAPI } from '../services/api';

const GeographicSearch = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Form states
  const [searchForm, setSearchForm] = useState({
    sku: '',
    searchRadiusInKm: '500',
    userLocation: {
      latitude: '42.880230',
      longitude: '-78.878738'
    }
  });

  const [distanceSearchForm, setDistanceSearchForm] = useState({
    sku: '',
    searchRadiusInKm: '500',
    userLocation: {
      latitude: '42.880230',
      longitude: '-78.878738'
    }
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

  const handleInventorySearch = async (e) => {
    e.preventDefault();
    if (!searchForm.sku || !searchForm.userLocation.latitude || !searchForm.userLocation.longitude) {
      setError({ success: false, message: 'Please fill in all required fields', data: null });
      return;
    }

    const searchData = {
      sku: parseInt(searchForm.sku),
      searchRadiusInKm: parseInt(searchForm.searchRadiusInKm),
      userLocation: {
        latitude: parseFloat(searchForm.userLocation.latitude),
        longitude: parseFloat(searchForm.userLocation.longitude)
      }
    };

    await handleApiCall(
      () => geographicAPI.inventorySearch(searchData),
      'Inventory search completed successfully'
    );
  };

  const handleInventorySearchWithDistance = async (e) => {
    e.preventDefault();
    if (!distanceSearchForm.sku || !distanceSearchForm.userLocation.latitude || !distanceSearchForm.userLocation.longitude) {
      setError({ success: false, message: 'Please fill in all required fields', data: null });
      return;
    }

    const searchData = {
      sku: parseInt(distanceSearchForm.sku),
      searchRadiusInKm: parseInt(distanceSearchForm.searchRadiusInKm),
      userLocation: {
        latitude: parseFloat(distanceSearchForm.userLocation.latitude),
        longitude: parseFloat(distanceSearchForm.userLocation.longitude)
      }
    };

    await handleApiCall(
      () => geographicAPI.inventorySearchWithDistance(searchData),
      'Inventory search with distance completed successfully'
    );
  };

  const renderStores = (stores) => {
    if (!stores || stores.length === 0) {
      return <p>No stores found within the specified radius.</p>;
    }

    return (
      <div className="store-list">
        {stores.map((store, index) => (
          <div key={index} className="store-item">
            <div className="store-info">
              <h4>{store.storeId}</h4>
              <p>
                <strong>SKU:</strong> {store.sku} | 
                <strong> Quantity:</strong> {store.quantity}
              </p>
              <p>
                <strong>Location:</strong> {store.storeLocation?.latitude?.toFixed(6)}, {store.storeLocation?.longitude?.toFixed(6)}
              </p>
              {store.distInKm && (
                <p>
                  <strong>Distance:</strong> {parseFloat(store.distInKm).toFixed(2)} km
                </p>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div className="store-quantity">
                {store.quantity}
              </div>
              {store.distInKm && (
                <div className="distance">
                  {parseFloat(store.distInKm).toFixed(1)} km
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderResult = () => {
    if (loading) {
      return (
        <div className="result">
          <div className="loading"></div>
          Searching inventory...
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
          {result.data && Array.isArray(result.data) && (
            <div style={{ marginTop: '15px' }}>
              <h4>Found {result.data.length} store(s):</h4>
              {renderStores(result.data)}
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
          Inventory Search by Location
        </h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Search for product availability in stores within a specified radius from your location.
        </p>
        
        <form onSubmit={handleInventorySearch}>
          <div className="form-group">
            <label htmlFor="search-sku">Product SKU</label>
            <input
              id="search-sku"
              type="number"
              value={searchForm.sku}
              onChange={(e) => setSearchForm({ ...searchForm, sku: e.target.value })}
              placeholder="Enter product SKU"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="search-radius">Search Radius (km)</label>
            <input
              id="search-radius"
              type="number"
              min="1"
              max="1000"
              value={searchForm.searchRadiusInKm}
              onChange={(e) => setSearchForm({ ...searchForm, searchRadiusInKm: e.target.value })}
              placeholder="Enter search radius in kilometers"
              required
            />
          </div>

          <div className="form-group">
            <label>Your Location</label>
            <div className="location-inputs">
              <input
                type="number"
                step="any"
                value={searchForm.userLocation.latitude}
                onChange={(e) => setSearchForm({
                  ...searchForm,
                  userLocation: { ...searchForm.userLocation, latitude: e.target.value }
                })}
                placeholder="Latitude"
                required
              />
              <input
                type="number"
                step="any"
                value={searchForm.userLocation.longitude}
                onChange={(e) => setSearchForm({
                  ...searchForm,
                  userLocation: { ...searchForm.userLocation, longitude: e.target.value }
                })}
                placeholder="Longitude"
                required
              />
            </div>
          </div>

          <button type="submit" className="button" disabled={loading}>
            <Search size={16} style={{ marginRight: '8px' }} />
            Search Inventory
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Navigation size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Inventory Search with Distance Sorting
        </h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Search for product availability and get results sorted by distance from your location.
        </p>
        
        <form onSubmit={handleInventorySearchWithDistance}>
          <div className="form-group">
            <label htmlFor="distance-search-sku">Product SKU</label>
            <input
              id="distance-search-sku"
              type="number"
              value={distanceSearchForm.sku}
              onChange={(e) => setDistanceSearchForm({ ...distanceSearchForm, sku: e.target.value })}
              placeholder="Enter product SKU"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="distance-search-radius">Search Radius (km)</label>
            <input
              id="distance-search-radius"
              type="number"
              min="1"
              max="1000"
              value={distanceSearchForm.searchRadiusInKm}
              onChange={(e) => setDistanceSearchForm({ ...distanceSearchForm, searchRadiusInKm: e.target.value })}
              placeholder="Enter search radius in kilometers"
              required
            />
          </div>

          <div className="form-group">
            <label>Your Location</label>
            <div className="location-inputs">
              <input
                type="number"
                step="any"
                value={distanceSearchForm.userLocation.latitude}
                onChange={(e) => setDistanceSearchForm({
                  ...distanceSearchForm,
                  userLocation: { ...distanceSearchForm.userLocation, latitude: e.target.value }
                })}
                placeholder="Latitude"
                required
              />
              <input
                type="number"
                step="any"
                value={distanceSearchForm.userLocation.longitude}
                onChange={(e) => setDistanceSearchForm({
                  ...distanceSearchForm,
                  userLocation: { ...distanceSearchForm.userLocation, longitude: e.target.value }
                })}
                placeholder="Longitude"
                required
              />
            </div>
          </div>

          <button type="submit" className="button" disabled={loading}>
            <Navigation size={16} style={{ marginRight: '8px' }} />
            Search with Distance
          </button>
        </form>
      </div>

      <div className="card">
        <h2>
          <Globe size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Sample Store Locations
        </h2>
        <p style={{ marginBottom: '15px', color: '#666' }}>
          Here are some sample store locations you can use for testing:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
          <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '5px', fontSize: '0.9rem' }}>
            <strong>Buffalo, NY</strong><br />
            Lat: 42.880230<br />
            Lng: -78.878738
          </div>
          <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '5px', fontSize: '0.9rem' }}>
            <strong>Rochester, NY</strong><br />
            Lat: 43.156578<br />
            Lng: -77.608849
          </div>
          <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '5px', fontSize: '0.9rem' }}>
            <strong>New York City</strong><br />
            Lat: 40.730610<br />
            Lng: -73.935242
          </div>
        </div>
      </div>

      {renderResult()}
    </div>
  );
};

export default GeographicSearch;
