import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../services/api';

const ConnectionStatus = () => {
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [lastChecked, setLastChecked] = useState(null);

  const checkConnection = async () => {
    try {
      setConnectionStatus('checking');
      // Try to ping the backend with a real API endpoint
      await api.get('/retrieveSKU?sku=1000006');
      setConnectionStatus('connected');
      setLastChecked(new Date());
    } catch (error) {
      console.error('Connection check failed:', error);
      setConnectionStatus('disconnected');
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkConnection();
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle size={16} color="#28a745" />;
      case 'disconnected':
        return <WifiOff size={16} color="#dc3545" />;
      case 'checking':
        return <Wifi size={16} color="#ffc107" />;
      default:
        return <AlertTriangle size={16} color="#6c757d" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Backend Connected';
      case 'disconnected':
        return 'Backend Disconnected';
      case 'checking':
        return 'Checking Connection...';
      default:
        return 'Unknown Status';
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return '#28a745';
      case 'disconnected':
        return '#dc3545';
      case 'checking':
        return '#ffc107';
      default:
        return '#6c757d';
    }
  };

  if (connectionStatus === 'disconnected') {
    return (
      <div style={{
        background: '#f8d7da',
        border: '1px solid #f5c6cb',
        borderRadius: '8px',
        padding: '1rem',
        margin: '1rem 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {getStatusIcon()}
          <div>
            <strong style={{ color: '#721c24' }}>{getStatusText()}</strong>
            <p style={{ margin: '0.25rem 0 0 0', color: '#721c24', fontSize: '0.9rem' }}>
              Please ensure the backend server is running on port 3000
            </p>
          </div>
        </div>
        <button 
          className="button" 
          onClick={checkConnection}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{
      background: connectionStatus === 'connected' ? '#d4edda' : '#fff3cd',
      border: `1px solid ${connectionStatus === 'connected' ? '#c3e6cb' : '#ffeaa7'}`,
      borderRadius: '8px',
      padding: '0.75rem',
      margin: '1rem 0',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.9rem'
    }}>
      {getStatusIcon()}
      <span style={{ color: connectionStatus === 'connected' ? '#155724' : '#856404' }}>
        {getStatusText()}
        {lastChecked && (
          <span style={{ marginLeft: '0.5rem', opacity: 0.7 }}>
            (Last checked: {lastChecked.toLocaleTimeString()})
          </span>
        )}
      </span>
    </div>
  );
};

export default ConnectionStatus;
