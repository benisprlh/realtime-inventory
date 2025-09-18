import React, { useState, useEffect } from 'react';
import { MapPin, Search, Navigation, Clock, Phone, Users, Package, AlertTriangle } from 'lucide-react';
import { geographicAPI } from '../services/api';

const StoreLocator = () => {
  const [loading, setLoading] = useState(false);
  const [searchForm, setSearchForm] = useState({
    sku: '',
    searchRadiusInKm: '100',
    userLocation: {
      latitude: '42.880230',
      longitude: '-78.878738'
    }
  });
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [showMap, setShowMap] = useState(false);

  // Store data from API response
  const [stores, setStores] = useState([]);

  useEffect(() => {
    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'inventory-update') {
        // Refresh search results if we have a search
        if (searchResults.length > 0) {
          handleSearch({ preventDefault: () => {} });
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [searchResults]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchForm.sku || !searchForm.userLocation.latitude || !searchForm.userLocation.longitude) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const searchData = {
        sku: parseInt(searchForm.sku),
        searchRadiusInKm: parseInt(searchForm.searchRadiusInKm),
        userLocation: {
          latitude: parseFloat(searchForm.userLocation.latitude),
          longitude: parseFloat(searchForm.userLocation.longitude)
        }
      };

      const response = await geographicAPI.inventorySearchWithDistance(searchData);
      const results = response.data || [];
      setSearchResults(results);
      
      // Extract unique stores from results
      const uniqueStores = results.reduce((acc, result) => {
        if (result.storeId && !acc.find(store => store.id === result.storeId)) {
          acc.push({
            id: result.storeId,
            name: `${result.storeId} Store`,
            address: `${result.storeId} Address`,
            phone: '(555) 000-0000',
            hours: '9AM-9PM',
            latitude: result.storeLocation?.latitude || 0,
            longitude: result.storeLocation?.longitude || 0,
            staff: Math.floor(Math.random() * 20) + 5
          });
        }
        return acc;
      }, []);
      
      setStores(uniqueStores);
    } catch (error) {
      console.error('Search error:', error);
      alert(`Search failed: ${error.response?.data?.error || error.message}`);
      setSearchResults([]);
      setStores([]);
    } finally {
      setLoading(false);
    }
  };

  const getStoreInfo = (storeId) => {
    return stores.find(store => store.id === storeId) || null;
  };

  const getDistanceColor = (distance) => {
    if (distance < 50) return '#28a745';
    if (distance < 100) return '#ffc107';
    return '#dc3545';
  };

  const StoreCard = ({ store, distance, quantity }) => {
    const storeInfo = getStoreInfo(store.storeId);
    if (!storeInfo) return null;

    return (
      <div 
        className="store-card" 
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0',
          cursor: 'pointer',
          transition: 'transform 0.2s ease'
        }}
        onClick={() => setSelectedStore({ ...store, ...storeInfo, distance, quantity })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#333', fontSize: '1.2rem' }}>{storeInfo.name}</h4>
            <p style={{ margin: '0 0 0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
              <MapPin size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {storeInfo.address}
            </p>
            <p style={{ margin: '0 0 0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
              <Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {storeInfo.phone}
            </p>
            <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
              <Clock size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {storeInfo.hours}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ 
              background: getDistanceColor(distance), 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '600',
              marginBottom: '0.5rem'
            }}>
              {distance.toFixed(1)} km
            </div>
            <div style={{ 
              background: '#667eea', 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              {quantity} units
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', color: '#666', fontSize: '0.9rem' }}>
            <Users size={16} style={{ marginRight: '4px' }} />
            {storeInfo.staff} staff
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className="button" 
              style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
              onClick={(e) => {
                e.stopPropagation();
                // Navigate to store
                window.open(`https://maps.google.com/?q=${storeInfo.latitude},${storeInfo.longitude}`, '_blank');
              }}
            >
              <Navigation size={14} style={{ marginRight: '4px' }} />
              Directions
            </button>
            <button 
              className="button secondary" 
              style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
              onClick={(e) => {
                e.stopPropagation();
                window.open(`tel:${storeInfo.phone}`, '_self');
              }}
            >
              <Phone size={14} style={{ marginRight: '4px' }} />
              Call
            </button>
          </div>
        </div>
      </div>
    );
  };

  const StoreDetailModal = ({ store, onClose }) => {
    if (!store) return null;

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
          maxWidth: '600px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
            <MapPin size={24} style={{ marginRight: '10px' }} />
            {store.name}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Store Information</h4>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>Address:</strong> {store.address}
              </p>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>Phone:</strong> {store.phone}
              </p>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>Hours:</strong> {store.hours}
              </p>
              <p style={{ margin: 0, color: '#666' }}>
                <strong>Staff:</strong> {store.staff} employees
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Product Availability</h4>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>SKU:</strong> {store.sku}
              </p>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>Quantity:</strong> {store.quantity} units
              </p>
              <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>
                <strong>Distance:</strong> {store.distance?.toFixed(1)} km
              </p>
              <p style={{ margin: 0, color: '#666' }}>
                <strong>Status:</strong> 
                <span style={{ 
                  color: store.quantity > 10 ? '#28a745' : store.quantity > 5 ? '#ffc107' : '#dc3545',
                  marginLeft: '0.5rem',
                  fontWeight: '600'
                }}>
                  {store.quantity > 10 ? 'In Stock' : store.quantity > 5 ? 'Low Stock' : 'Critical Stock'}
                </span>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button className="button secondary" onClick={onClose}>
              Close
            </button>
            <button 
              className="button" 
              onClick={() => window.open(`https://maps.google.com/?q=${store.latitude},${store.longitude}`, '_blank')}
            >
              <Navigation size={16} style={{ marginRight: '8px' }} />
              Get Directions
            </button>
            <button 
              className="button" 
              onClick={() => window.open(`tel:${store.phone}`, '_self')}
            >
              <Phone size={16} style={{ marginRight: '8px' }} />
              Call Store
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Search Form */}
      <div className="card">
        <h2 style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
          <Search size={24} style={{ marginRight: '10px' }} />
          Find Product in Stores
        </h2>
        
        <form onSubmit={handleSearch}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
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
                placeholder="Enter search radius"
                required
              />
            </div>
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
            {loading ? 'Searching...' : 'Search Stores'}
          </button>
        </form>
      </div>

      {/* Quick Location Buttons */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Quick Location Search</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { name: 'Buffalo, NY', lat: 42.880230, lng: -78.878738 },
            { name: 'Rochester, NY', lat: 43.156578, lng: -77.608849 },
            { name: 'New York City', lat: 40.730610, lng: -73.935242 },
            { name: 'Syracuse, NY', lat: 43.088947, lng: -76.154480 }
          ].map(location => (
            <button
              key={location.name}
              className="button secondary"
              onClick={() => setSearchForm({
                ...searchForm,
                userLocation: { latitude: location.lat.toString(), longitude: location.lng.toString() }
              })}
              style={{ padding: '1rem', textAlign: 'center' }}
            >
              <MapPin size={16} style={{ marginRight: '8px' }} />
              {location.name}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
            <Package size={20} style={{ marginRight: '8px' }} />
            Found {searchResults.length} store(s) with this product
          </h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {searchResults.map((store, index) => (
              <StoreCard 
                key={index} 
                store={store} 
                distance={parseFloat(store.distInKm || 0)} 
                quantity={store.quantity} 
              />
            ))}
          </div>
        </div>
      )}

      {searchResults.length === 0 && !loading && searchForm.sku && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <AlertTriangle size={48} color="#ffc107" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#666', marginBottom: '0.5rem' }}>No stores found</h3>
          <p style={{ color: '#999' }}>Try increasing your search radius or check a different product</p>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading"></div>
          <p>Searching stores...</p>
        </div>
      )}

      {/* Store Detail Modal */}
      {selectedStore && (
        <StoreDetailModal 
          store={selectedStore} 
          onClose={() => setSelectedStore(null)} 
        />
      )}
    </div>
  );
};

export default StoreLocator;
