import React from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[STUDYLF ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] items-center justify-center bg-[#FFFFFF] px-4 py-20 text-[#16140F]">
          <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-6 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF5F0] text-[#E87048]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-serif text-2xl text-[#000000]">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-[#737373]">
              {this.state.errorMessage}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E87048] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D85C34]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reload Page</span>
              </button>
              <a
                href="/"
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-semibold text-[#16140F] hover:border-[#281058]"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Back to Home</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
