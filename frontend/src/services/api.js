import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Trigger cross-tab sync for successful requests
    if (response.config.method !== 'get') {
      localStorage.setItem('inventory-update', Date.now().toString());
    }
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    // Handle different types of errors
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      console.error('Backend server is not running. Please start the backend server on port 3000');
      return Promise.reject(new Error('Backend server is not running. Please start the backend server on port 3000'));
    }
    
    if (error.response) {
      // Server responded with error status
      console.error('Server Error:', error.response.status, error.response.data);
      return Promise.reject(error.response.data?.error || error.response.data || error.message);
    } else if (error.request) {
      // Request was made but no response received
      console.error('No response received:', error.request);
      return Promise.reject(new Error('No response from server. Please check if backend is running.'));
    } else {
      // Something else happened
      console.error('Request setup error:', error.message);
      return Promise.reject(error);
    }
  }
);

// Stock Management APIs
export const stockAPI = {
  // Retrieve single SKU
  retrieveSKU: async (sku) => {
    const response = await api.get(`/retrieveSKU?sku=${sku}`);
    return response.data;
  },

  // Update SKU quantity
  updateSKU: async (data) => {
    const response = await api.post('/updateSKU', data);
    return response.data;
  },

  // Increment SKU quantity
  incrementSKU: async (data) => {
    const response = await api.post('/incrementSKU', data);
    return response.data;
  },

  // Decrement SKU quantity
  decrementSKU: async (data) => {
    const response = await api.post('/decrementSKU', data);
    return response.data;
  },

  // Retrieve multiple SKUs
  retrieveManySKUs: async (data) => {
    const response = await api.post('/retrieveManySKUs', data);
    return response.data;
  },

  // Decrement multiple SKUs
  decrementManySKUs: async (data) => {
    const response = await api.post('/decrementManySKUs', data);
    return response.data;
  }
};

// Geographic Search APIs
export const geographicAPI = {
  // Search inventory by location
  inventorySearch: async (data) => {
    const response = await api.post('/inventorySearch', data);
    return response.data;
  },

  // Search inventory with distance sorting
  inventorySearchWithDistance: async (data) => {
    const response = await api.post('/inventorySearchWithDistance', data);
    return response.data;
  }
};

export default api;
