import React, { Component, ErrorInfo, ReactNode } from 'react';
import ServerErrorPage from '@/pages/500ErrorPage';
import NetworkErrorPage from '@/pages/NetworkErrorPage';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  private isNetworkError(error?: Error) {
    if (!error) return false;
    return (
      error.message === 'Failed to fetch' ||
      error.message === 'NetworkError when attempting to fetch resource.' ||
      error.name === 'NetworkError' ||
      !window.navigator.onLine
    );
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      if (this.isNetworkError(this.state.error)) {
        return <NetworkErrorPage retry={this.handleReset} />;
      }

      return (
        <ServerErrorPage 
          error={this.state.error} 
          resetErrorBoundary={this.handleReset} 
        />
      );
    }

    return this.props.children;
  }
}
