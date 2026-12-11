import { Component, type ReactNode } from "react";

interface Props {
  label: string;
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/** Contain a render failure to the active view; the surrounding workspace stays interactive. */
export class RetryableSection extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <section aria-label={`${this.props.label} recovery`} className="m-4 rounded-md border-2 border-black bg-[#FAF9F5] p-5 text-[#0A0A0A]">
        <p role="alert" className="text-sm">This view couldn’t load. The rest of your workspace is still available.</p>
        <button
          type="button"
          onClick={() => this.setState({ failed: false })}
          className="mt-3 rounded-md border-2 border-black bg-[#FFD100] px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Retry view
        </button>
      </section>
    );
  }
}
