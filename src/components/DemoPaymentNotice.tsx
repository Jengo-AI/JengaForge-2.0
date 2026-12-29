export function DemoPaymentNotice({ action }: { action: string }) {
  return (
    <div role="note" className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FFF6C9] p-4 space-y-1">
      <div className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold">Demo / preview only</div>
      <p className="text-sm">
        {action} This is not a live payment. No M-Pesa, card, or bank provider is connected, no funds move, and you have not paid.
      </p>
    </div>
  );
}
