import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "An unexpected error occurred."
    };
  }

  handleResetApp = () => {
    try {
      localStorage.removeItem("vista_quest_state_v1");
    } catch {
      // ignore storage errors
    }
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FDFBF7] text-[#1E242B]">
          <div className="qt-card max-w-md w-full p-6 text-center space-y-4">
            <div className="text-4xl">🧭</div>
            <h1 className="font-display font-extrabold text-xl">Something went off the trail</h1>
            <p className="text-xs text-[#5A6578] leading-relaxed">
              {this.state.message}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="qt-tap flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-white"
                style={{ background: "#E05A47" }}
              >
                Reload Page
              </button>
              <button
                onClick={this.handleResetApp}
                className="qt-tap flex-1 px-4 py-2.5 rounded-xl text-xs font-bold border border-[#1E242B14] bg-neutral-50"
              >
                Reset Local Progress
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
