import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F9FF] dark:bg-[#031427] text-[#0B1C30] dark:text-[#D3E4FE]">
          <div className="max-w-md w-full rounded-lg border border-[#C4C6CF] dark:border-[#314257] bg-white dark:bg-[#102034] p-6 flex flex-col gap-3">
            <h1 className="font-headline text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start rounded-md bg-[#006C4E] text-white px-4 py-2 text-sm font-semibold hover:opacity-90"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
