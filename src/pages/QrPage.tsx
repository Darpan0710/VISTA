import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  QrCode,
  AlertCircle,
  Gift,
  Tag
} from "lucide-react";
import confetti from "canvas-confetti";
import { useGame } from "../context/GameContext";
import { resolveDestination, Partner } from "../data/cities";
import { playTap } from "../utils/audio";

export const QrPage: React.FC = () => {
  const navigate = useNavigate();
  const { destination, redeemPartner, redeemedPartners } = useGame();
  const [inputCode, setInputCode] = useState("");
  const [redeemedPartner, setRedeemedPartner] = useState<Partner | null>(null);
  const [wasNewlyAwarded, setWasNewlyAwarded] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const scanTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const cityData = useMemo(
    () => (destination ? resolveDestination(destination) : null),
    [destination]
  );

  if (!cityData) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--qt-ink-2)] mb-4">Pick a destination first.</p>
        <button
          onClick={() => {
            playTap();
            navigate("/");
          }}
          className="qt-tap px-5 min-h-[44px] py-2.5 rounded-xl font-semibold text-white"
          style={{ background: "var(--qt-accent)" }}
        >
          Choose a destination
        </button>
      </div>
    );
  }

  const partners = cityData.partners || [];

  const handleRedeem = (codeToTest: string) => {
    playTap();
    const clean = codeToTest.trim().toUpperCase();
    if (!clean) {
      setErrorMessage("Enter a merchant perk code first.");
      setRedeemedPartner(null);
      return;
    }
    const match = partners.find((p) => p.code.toUpperCase() === clean);

    if (!match) {
      setErrorMessage("No merchant perk found for this code. Tap one of the codes below!");
      setRedeemedPartner(null);
      return;
    }

    const awarded = redeemPartner(match.id, 30);
    setWasNewlyAwarded(awarded);
    setErrorMessage("");
    setRedeemedPartner(match);

    if (awarded) {
      try {
        confetti({ particleCount: 60, spread: 50 });
      } catch {
        // ignore
      }
    }
  };

  const handleSimulateScan = () => {
    setScanning(true);
    scanTimerRef.current = window.setTimeout(() => {
      setScanning(false);
      if (partners.length > 0) {
        const nextPartner = partners.find((p) => !redeemedPartners.includes(p.id)) || partners[0];
        handleRedeem(nextPartner.code);
      }
    }, 1000);
  };

  return (
    <div className="py-4 space-y-4 max-w-3xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            playTap();
            navigate("/dashboard");
          }}
          aria-label="Back to dashboard"
          className="qt-tap w-10 h-10 rounded-full qt-pill flex items-center justify-center hover:bg-neutral-50 shrink-0"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="min-w-0">
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)] leading-tight flex items-center gap-2 truncate">
            <QrCode size={20} className="shrink-0" style={{ color: "var(--state-accent)" }} />
            <span className="truncate">QR Rewards · {cityData.place}</span>
          </h1>
          <p className="text-xs text-[var(--qt-ink-2)] mt-0.5 sm:mt-1">
            Scan at verified heritage cafes, stays, and artisan studios to unlock perks.
          </p>
        </div>
      </div>

      {/* QR Scanner Viewport Box */}
      <div className="qt-card p-6 text-center border-2 border-dashed border-[var(--qt-border)] relative overflow-hidden bg-neutral-900 text-white rounded-3xl">
        <div className="relative z-10 py-4 sm:py-6">
          <div className="w-24 h-24 mx-auto mb-3 border-2 border-white/40 rounded-2xl flex items-center justify-center relative">
            <QrCode size={48} className="text-white/80" />
            {scanning && (
              <div className="absolute inset-x-0 h-1 bg-emerald-400 top-0 animate-bounce" />
            )}
          </div>
          <p className="text-xs text-white/80 max-w-xs mx-auto">
            {scanning ? "Scanning merchant QR code..." : "Point camera or test instant scan simulation"}
          </p>
          <button
            onClick={handleSimulateScan}
            disabled={scanning}
            className="qt-tap mt-4 px-5 min-h-[44px] py-2.5 rounded-xl text-xs font-bold text-white shadow-lg bg-[var(--qt-accent)] hover:brightness-110"
          >
            {scanning ? "Detecting..." : "Simulate QR Camera Scan"}
          </button>
        </div>
      </div>

      {/* Manual Code Input */}
      <div className="qt-card p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)] mb-2 flex items-center gap-1.5">
          <Tag size={13} /> Or Enter Merchant Perk Code
        </div>
        <div className="flex gap-2">
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleRedeem(inputCode)}
            placeholder="e.g. VISTACAFE"
            aria-label="Merchant perk code"
            className="flex-1 min-w-0 px-3 min-h-[44px] rounded-xl text-base sm:text-sm border border-[var(--qt-border)] bg-neutral-50 font-mono font-bold tracking-wider outline-none focus:border-[var(--qt-accent)]"
          />
          <button
            onClick={() => handleRedeem(inputCode)}
            className="qt-tap px-5 min-h-[44px] rounded-xl text-xs font-bold text-white shrink-0 whitespace-nowrap"
            style={{ background: "var(--state-accent)" }}
          >
            Redeem
          </button>
        </div>

        {errorMessage && (
          <div className="mt-2 text-xs text-red-600 flex items-center gap-1.5 font-medium">
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Success Banner if redeemed */}
      {redeemedPartner && (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Gift size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-800">
                <span>{wasNewlyAwarded ? "Perk Unlocked" : "Verified Merchant Pass"}</span>
                <span aria-hidden="true">·</span>
                <span>{wasNewlyAwarded ? "+30 XP & Badge" : "Already Redeemed"}</span>
              </div>
              <h3 className="font-display font-black text-lg text-emerald-950 mt-1">
                {redeemedPartner.name}
              </h3>
              <p className="text-xs text-emerald-900 font-bold mt-0.5">
                Reward: {redeemedPartner.reward}
              </p>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                {redeemedPartner.experience}
              </p>
              <div className="mt-3 text-[11px] font-mono text-emerald-900 font-bold bg-white/70 px-2.5 py-1 rounded inline-block border border-emerald-300">
                Verified Code: {redeemedPartner.code}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Available Merchant Partners */}
      <div className="qt-card p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)] mb-3 tabular-nums">
          Available Merchant Partners ({partners.length})
        </h3>
        <div className="space-y-2.5">
          {partners.map((partner) => {
            const isRedeemed = redeemedPartners.includes(partner.id);
            return (
              <div
                key={partner.id}
                className="p-3 rounded-xl border border-[var(--qt-border)] bg-neutral-50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-xs text-[var(--qt-ink)] truncate">
                      {partner.name}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white border border-[var(--qt-border)] shrink-0">
                      {partner.code}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--qt-accent)] font-semibold mt-0.5">
                    {partner.reward}
                  </div>
                </div>

                <button
                  onClick={() => handleRedeem(partner.code)}
                  className="qt-tap px-3.5 min-h-[40px] rounded-lg text-xs font-bold text-white shadow-sm shrink-0 whitespace-nowrap"
                  style={{ background: isRedeemed ? "#10b981" : "var(--state-accent)" }}
                >
                  {isRedeemed ? "Show Pass" : "Test Code"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
