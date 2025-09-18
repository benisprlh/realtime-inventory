import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          textAlign: 'center',
          background: '#f8f9fa',
          borderRadius: '12px',
          border: '1px solid #e9ecef',
          margin: '2rem 0'
        }}>
          <AlertTriangle size={48} color="#dc3545" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#dc3545', marginBottom: '1rem' }}>Something went wrong</h3>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            An error occurred while loading this component. Please try refreshing the page.
          </p>
          <button 
            className="button" 
            onClick={() => window.location.reload()}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <RefreshCw size={16} />
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
