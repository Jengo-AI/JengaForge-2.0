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
    let readable = error.message || "An unexpected workspace error occurred.";
    try {
      const parsed = JSON.parse(readable);
      if (parsed && typeof parsed.error === "string") {
        readable = `${parsed.error} (${parsed.operationType || "operation"} on ${parsed.path || "database"})`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F5] text-[#0A0A0A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] overflow-hidden">
            <div className="h-2 w-full jengo-hazard-stripe" />
            <div className="p-6 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.1em] text-[#6B6A63]">
                Workspace Recovery
              </div>
              <h1 className="font-display text-2xl font-bold">
                Something interrupted this view.
              </h1>
              <p className="text-sm text-[#6B6A63] font-mono break-words bg-[#FFF6C9]/60 border border-[#0A0A0A] rounded-[6px] p-3">
                {this.state.message}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => this.setState({ hasError: false, message: "" })}
                  className="px-4 py-2 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase font-semibold"
                >
                  Retry View
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-transparent text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase font-semibold"
                >
                  Reload App
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
