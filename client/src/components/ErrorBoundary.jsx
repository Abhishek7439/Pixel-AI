import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center text-on-surface">
          <h1 className="font-display text-headline-md font-bold">Something went wrong</h1>
          <p className="mt-2 max-w-md text-body-md text-on-surface-variant">
            An unexpected error occurred. Please refresh the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-md bg-brand-gradient px-5 py-2.5 text-label-lg font-semibold text-white shadow-glow"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
