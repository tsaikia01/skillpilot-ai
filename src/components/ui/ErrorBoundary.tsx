import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-navy-950 p-6 text-slate-100">
          <div className="glass-card max-w-md p-6 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-ember-400" />
            <h1 className="mt-3 text-lg font-bold text-white">Something went wrong</h1>
            <p className="mt-1.5 text-xs text-slate-400">{this.state.errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary mt-5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
