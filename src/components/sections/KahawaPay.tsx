import React, { useState } from "react";
import { Check, Coffee, Copy, CreditCard, Plus, Smartphone, X } from "lucide-react";
import { LedgerEntry, PaymentLink } from "../../types/jenga";

interface KahawaPayProps {
  links: PaymentLink[];
  ledger: LedgerEntry[];
  onCreateLink: (link: Omit<PaymentLink, "id" | "active" | "paymentsCount">) => void;
  onRecordPayment: (
    linkId: string,
    payer: string,
    method: "M-Pesa" | "Card"
  ) => void;
}

export function KahawaPay({
  links,
  ledger,
  onCreateLink,
  onRecordPayment,
}: KahawaPayProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [checkoutLink, setCheckoutLink] = useState<PaymentLink | null>(null);
  const [payMethod, setPayMethod] = useState<"M-Pesa" | "Card">("M-Pesa");
  const [payerContact, setPayerContact] = useState("0712 345 678");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<PaymentLink["type"]>("Tip / Kahawa");
  const [amountKes, setAmountKes] = useState("500");
  const [rail, setRail] = useState<PaymentLink["rail"]>("M-Pesa + Card");

  const totalSettled = ledger.reduce((sum, entry) => sum + entry.amountKes, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const kes = Math.max(50, Number(amountKes) || 350);
    onCreateLink({
      title: title.trim(),
      type,
      amountKes: kes,
      amountUsd: Math.max(1, Math.round(kes / 130)),
      rail,
    });
    setTitle("");
    setShowCreate(false);
  };

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`https://kahawa.pay/l/${id}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutLink) return;
    onRecordPayment(
      checkoutLink.id,
      payerContact.trim() || "0712 *** 678",
      payMethod
    );
    setCheckoutLink(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            11 · Creator Monetization
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            KahawaPay
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Collect creator tips, workshop seats, and digital skill payouts over
            M-Pesa STK and international cards.
          </p>
        </div>

        <button
          onClick={() => setShowCreate((v) => !v)}
          className="px-4 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FFF6C9] whitespace-nowrap shrink-0"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showCreate ? "Close Form" : "New Payment Link"}</span>
        </button>
      </div>

      {/* Balance Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#0A0A0A] text-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#FFD100]">
            Settled Balance
          </div>
          <div className="font-display text-3xl font-bold mt-1">
            KES {totalSettled.toLocaleString()}
          </div>
          <div className="font-mono text-xs text-[#DCDACF] mt-1">
            ~${Math.round(totalSettled / 130).toLocaleString()} USD equivalent
          </div>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
            Active Checkout Links
          </div>
          <div className="font-display text-3xl font-bold mt-1">
            {links.length}
          </div>
          <div className="font-mono text-xs text-[#6B6A63] mt-1">
            M-Pesa Paybill &amp; Card enabled
          </div>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
            Recorded Settlements
          </div>
          <div className="font-display text-3xl font-bold mt-1">
            {ledger.length}
          </div>
          <div className="font-mono text-xs text-[#6B6A63] mt-1">
            Includes PromptSoko licensing
          </div>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="border-2 border-[#0A0A0A] rounded-[8px] p-6 bg-[#FFF6C9]/40 space-y-4"
        >
          <div className="font-display text-lg font-bold">
            Create KahawaPay Link
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Checkout title"
              className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PaymentLink["type"])}
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option value="Tip / Kahawa">Tip / Kahawa</option>
              <option value="Skill Pack">Skill Pack</option>
              <option value="Workshop">Workshop</option>
              <option value="Retainer">Retainer</option>
            </select>
            <input
              type="number"
              min={50}
              value={amountKes}
              onChange={(e) => setAmountKes(e.target.value)}
              placeholder="Amount KES"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] tabular-nums"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={rail}
              onChange={(e) => setRail(e.target.value as PaymentLink["rail"])}
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option value="M-Pesa + Card">M-Pesa + Card</option>
              <option value="M-Pesa STK">M-Pesa STK</option>
              <option value="Card / Apple Pay">Card / Apple Pay</option>
            </select>
            <button
              type="submit"
              className="px-5 py-2 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
            >
              Activate Link
            </button>
          </div>
        </form>
      )}

      {/* Checkout Simulation Drawer */}
      {checkoutLink && (
        <form
          onSubmit={handleCheckoutSubmit}
          className="border-2 border-[#0A0A0A] rounded-[8px] p-6 bg-[#FFF6C9] space-y-4"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.08em]">
                Test Checkout Preview
              </div>
              <h3 className="font-display text-xl font-bold mt-0.5">
                {checkoutLink.title} · KES{" "}
                {checkoutLink.amountKes.toLocaleString()}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutLink(null)}
              className="p-1.5 border-2 border-[#0A0A0A] rounded-[6px] bg-[#FAF9F5]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPayMethod("M-Pesa")}
                className={`flex-1 py-2 text-xs font-mono uppercase border-2 border-[#0A0A0A] rounded-[6px] inline-flex items-center justify-center gap-1.5 ${
                  payMethod === "M-Pesa"
                    ? "bg-[#0A0A0A] text-[#FFD100]"
                    : "bg-[#FAF9F5]"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>M-Pesa</span>
              </button>
              <button
                type="button"
                onClick={() => setPayMethod("Card")}
                className={`flex-1 py-2 text-xs font-mono uppercase border-2 border-[#0A0A0A] rounded-[6px] inline-flex items-center justify-center gap-1.5 ${
                  payMethod === "Card"
                    ? "bg-[#0A0A0A] text-[#FFD100]"
                    : "bg-[#FAF9F5]"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>
            </div>
            <input
              type="text"
              value={payerContact}
              onChange={(e) => setPayerContact(e.target.value)}
              placeholder={
                payMethod === "M-Pesa" ? "07XX XXX XXX" : "payer@domain.com"
              }
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <button
              type="submit"
              className="py-2 px-4 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:bg-[#FAF9F5]"
            >
              Confirm KES {checkoutLink.amountKes.toLocaleString()} Settlement
            </button>
          </div>
        </form>
      )}

      {/* Links & Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
            Payment Links
          </div>
          {links.map((link) => (
            <div
              key={link.id}
              className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] uppercase text-[#6B6A63]">
                    {link.type} · {link.rail}
                  </div>
                  <h3 className="font-display text-lg font-bold mt-0.5">
                    {link.title}
                  </h3>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <div className="font-display text-lg font-bold">
                    KES {link.amountKes.toLocaleString()}
                  </div>
                  <div className="font-mono text-[11px] text-[#6B6A63]">
                    {link.paymentsCount} paid
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCheckoutLink(link)}
                  className="flex-1 py-1.5 px-3 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FFF6C9]"
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>Open Checkout</span>
                </button>
                <button
                  onClick={() => handleCopy(link.id)}
                  className="py-1.5 px-3 bg-transparent border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase inline-flex items-center gap-1 hover:bg-[#FFF6C9]"
                >
                  {copiedId === link.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Ledger */}
        <div className="lg:col-span-7 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
          <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
            Settlement Ledger
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b-2 border-[#0A0A0A] font-mono text-[11px] uppercase text-[#6B6A63]">
                  <th className="py-2 pr-3">When</th>
                  <th className="py-2 px-3">Item</th>
                  <th className="py-2 px-3">Rail</th>
                  <th className="py-2 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-[#DCDACF] hover:bg-[#FFF6C9]/40"
                  >
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#6B6A63] whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium">{tx.description}</div>
                      <div className="font-mono text-[11px] text-[#6B6A63]">
                        {tx.payer}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs">
                      {tx.method}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-xs font-bold whitespace-nowrap">
                      +KES {tx.amountKes.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
