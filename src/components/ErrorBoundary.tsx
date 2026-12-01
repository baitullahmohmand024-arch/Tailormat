import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('TailorMate ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#061329] text-[#F8F7F3] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#101C30] border border-[#D6A64B]/40 p-6 text-center space-y-4 shadow-xl">
            <h1 className="font-display text-xl font-bold text-[#F4C65E]">
              TailorMate Safe Recovery
            </h1>
            <p className="text-xs sm:text-sm text-[#C7CBD4] leading-relaxed">
              {this.state.message}
            </p>
            <p className="text-[11px] text-[#8C96A5]">
              Your offline SQLite tailoring records are safely stored on this device.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[46px] rounded-2xl bg-[#D6A64B] text-[#061329] font-bold text-sm hover:bg-[#F4C65E] transition-colors"
            >
              Reload TailorMate
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
