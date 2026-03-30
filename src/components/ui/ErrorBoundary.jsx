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
    console.error("Uncaught error:", error, errorInfo);
  }

  handleRestart = () => {
    localStorage.removeItem('farm-data'); // Clear potentially corrupted data
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border-2 border-rust shadow-xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-rust/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-rust" />
            </div>
            <h1 className="font-playfair text-2xl font-bold text-earth mb-4">Something went wrong</h1>
            <p className="text-app-text-3 mb-8">
              The application encountered an unexpected error. This might be due to corrupted data or a temporary glitch.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-2 bg-earth text-white py-3 rounded-xl font-bold hover:bg-earth-mid transition-colors"
              >
                <RefreshCw className="w-4 h-4" /> Try Refreshing
              </button>
              <button
                onClick={this.handleRestart}
                className="w-full text-xs text-rust font-bold hover:underline"
              >
                Clear Data & Start Fresh
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-8 p-4 bg-sand/20 rounded-lg text-left overflow-auto max-h-40">
                <code className="text-[10px] text-rust">{this.state.error?.toString()}</code>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
