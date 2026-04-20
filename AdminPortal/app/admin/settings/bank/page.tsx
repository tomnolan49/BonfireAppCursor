"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Building2, CheckCircle2, Loader2, RefreshCw, Shield, Unplug } from "lucide-react";

type BankPhase = "disconnected" | "connecting" | "connected" | "error";

export default function BankSettingsPage() {
  const [phase, setPhase] = useState<BankPhase>("disconnected");
  const [failNext, setFailNext] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error" | "info"; title: string; message?: string } | null>(null);

  function startConnect() {
    setPhase("connecting");
    setToast(null);
    window.setTimeout(() => {
      if (failNext) {
        setFailNext(false);
        setPhase("error");
        setToast({
          kind: "error",
          title: "Connection interrupted",
          message: "We couldn’t verify your bank. Check credentials or try a different institution.",
        });
        return;
      }
      setPhase("connected");
      setToast({ kind: "success", title: "Bank connected", message: "Dues payouts can now deposit to •••• 4821." });
    }, 1800);
  }

  return (
    <div>
      <Topbar title="Bank Account" />
      <main className="mx-auto max-w-2xl space-y-5 p-6">
        {toast && <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />}

        <div className="card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-cypress/10 text-cypress">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-text-primary">Operating account</h2>
              <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                Connect the checking account where HOA dues should settle. Residents never see full account numbers.
              </p>
            </div>
          </div>

          {phase === "disconnected" && (
            <div className="rounded-xl border border-dashed border-border-primary bg-bg-base px-4 py-8 text-center">
              <Shield className="mx-auto text-text-secondary" size={26} />
              <p className="mt-3 text-sm font-semibold text-text-primary">No bank linked yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-text-secondary">
                You’ll sign in through your bank’s secure portal (read-only verification, then ACH for payouts).
              </p>
              <button type="button" className="btn-primary mx-auto mt-4 gap-2 px-5 py-2.5 text-sm" onClick={startConnect}>
                Connect bank account
              </button>
              <button
                type="button"
                className="mx-auto mt-2 block text-center text-[11px] font-semibold text-text-secondary underline hover:text-cypress"
                onClick={() => {
                  setFailNext(true);
                  startConnect();
                }}
              >
                Troubleshoot: simulate failed connection
              </button>
            </div>
          )}

          {phase === "connecting" && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-border-primary bg-gray-lightest/50 px-6 py-12">
              <Loader2 className="animate-spin text-cypress" size={28} />
              <p className="mt-4 text-sm font-semibold text-text-primary">Connecting to your bank…</p>
              <p className="mt-1 text-center text-xs text-text-secondary">Do not close this tab.</p>
              <button type="button" className="btn-secondary mt-6 text-sm" onClick={() => setPhase("disconnected")}>
                Cancel
              </button>
            </div>
          )}

          {phase === "error" && (
            <div className="rounded-xl border border-bonfire/25 bg-bonfire/5 px-4 py-5">
              <p className="text-sm font-bold text-text-primary">We couldn’t finish linking</p>
              <p className="mt-1 text-sm text-text-secondary">
                Try again or use a different browser if your bank blocks embedded windows.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-primary gap-1.5 text-sm" onClick={startConnect}>
                  <RefreshCw size={14} /> Try again
                </button>
                <button type="button" className="btn-secondary text-sm" onClick={() => setPhase("disconnected")}>
                  Start over
                </button>
              </div>
            </div>
          )}

          {phase === "connected" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-cypress/20 bg-cypress/5 px-4 py-3">
                <CheckCircle2 className="text-cypress" size={22} />
                <div>
                  <p className="text-sm font-bold text-text-primary">First National — Checking</p>
                  <p className="text-xs text-text-secondary">Last verified Apr 2, 2026 · Routing ••••0126 Account ••••4821</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary gap-1.5 text-sm" onClick={() => setToast({ kind: "info", title: "Micro-deposits", message: "Two small deposits will post within 2 business days for final verification." })}>
                  Verify with micro-deposits
                </button>
                <button type="button" className="btn-ghost gap-1.5 text-sm text-bonfire" onClick={() => setDisconnectOpen(true)}>
                  <Unplug size={14} /> Disconnect
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-text-primary">Payout schedule</h3>
          <p className="mt-1 text-xs text-text-secondary leading-relaxed">
            Collected dues batch to this account every Tuesday and Friday. Same-day transfers may incur an extra fee from
            your processor.
          </p>
        </div>
      </main>

      <ConfirmDialog
        open={disconnectOpen}
        title="Disconnect bank account?"
        description="Online dues collection will pause until you connect a new account. Pending payouts will still complete."
        confirmLabel="Disconnect"
        variant="danger"
        onCancel={() => setDisconnectOpen(false)}
        onConfirm={() => {
          setDisconnectOpen(false);
          setPhase("disconnected");
          setToast({ kind: "info", title: "Bank disconnected", message: "Reconnect anytime from this page." });
        }}
      />
    </div>
  );
}
