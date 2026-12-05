import React, { useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Upload,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { useGame, normalizeCityKey } from "../context/GameContext";
import { resolveDestination } from "../data/cities";
import { playTap } from "../utils/audio";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function compressImageFile(file: File, maxDim = 640, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid or unsupported image format."));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

interface Challenge {
  id: string;
  title: string;
  instr: string;
  xp: number;
}

const PHOTO_CHALLENGES: Challenge[] = [
  {
    id: "pose",
    title: "Recreate a Historical Pose",
    instr: "Find a statue, mural, or stone carving and mirror its pose. Frame it like a postcard from the past.",
    xp: 40
  },
  {
    id: "carving",
    title: "Find a Traditional Carving",
    instr: "Photograph a carved wooden doorway, jali lattice screen, or pillar detail up close.",
    xp: 40
  },
  {
    id: "reflection",
    title: "Take a Reflection Shot",
    instr: "Use water, glass, or a polished marble surface to capture a shimmering reflection of the place.",
    xp: 40
  },
  {
    id: "architecture",
    title: "Capture Local Architecture",
    instr: "Shoot a monument that tells the story of this city — symmetry, vibrant colour, and timeless geometry.",
    xp: 40
  }
];

export const PhotosPage: React.FC = () => {
  const navigate = useNavigate();
  const { destination, photos, submitPhoto } = useGame();
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const cityKey = normalizeCityKey(cityData.place);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedChallenge) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    setUploadError(null);
    try {
      const compressedDataUrl = await compressImageFile(file);
      submitPhoto(`${cityKey}:${selectedChallenge.id}`, compressedDataUrl, selectedChallenge.xp);
      setSelectedChallenge(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not process image.");
    }
  };

  const handleSimulateCapture = (challenge: Challenge) => {
    setUploadError(null);
    const safeTitle = escapeXml(challenge.title);
    const safePlace = escapeXml(`${cityData.place}, India`);
    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="#f4ece1"/><circle cx="200" cy="150" r="80" fill="#e05a47" opacity="0.2"/><text x="50%" y="45%" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#1e242b">${safeTitle}</text><text x="50%" y="60%" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#5a6578">${safePlace}</text></svg>`;
    const svgData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvg)}`;
    submitPhoto(`${cityKey}:${challenge.id}`, svgData, challenge.xp);
  };

  return (
    <div className="py-4 space-y-4 max-w-3xl mx-auto">
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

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
            <Camera size={20} className="shrink-0" style={{ color: "var(--state-accent)" }} />
            <span className="truncate">Photo Challenges · {cityData.place}</span>
          </h1>
          <p className="text-xs text-[var(--qt-ink-2)] mt-0.5 sm:mt-1">
            Capture the city your way. Upload photos or test quick frames for XP.
          </p>
        </div>
      </div>

      {/* Upload Error Alert */}
      {uploadError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2"
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {PHOTO_CHALLENGES.map((ch) => {
          const photoUrl = photos[`${cityKey}:${ch.id}`];
          const isDone = Boolean(photoUrl);

          return (
            <div key={ch.id} className="qt-card p-4 flex flex-col justify-between transition-all">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display font-bold text-base text-[var(--qt-ink)] leading-snug">
                    {ch.title}
                  </h2>
                  <span
                    className="text-xs font-bold tabular-nums shrink-0"
                    style={{ color: "var(--qt-accent)" }}
                  >
                    +{ch.xp} XP
                  </span>
                </div>
                <p className="text-xs text-[var(--qt-ink-2)] mt-1.5 leading-relaxed">{ch.instr}</p>
              </div>

              {isDone ? (
                <div className="mt-4 p-3 bg-neutral-50 rounded-xl border border-[var(--qt-border)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={photoUrl}
                      alt={ch.title}
                      className="w-16 h-16 rounded-lg object-cover border border-[var(--qt-border)] shrink-0"
                    />
                    <div className="text-xs min-w-0">
                      <div className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 size={14} className="shrink-0" />
                        <span>Photo Verified</span>
                      </div>
                      <div className="text-[11px] text-[var(--qt-ink-2)] mt-0.5">
                        Stamped in your {cityData.place} album (+{ch.xp} XP).
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      playTap();
                      setSelectedChallenge(ch);
                      fileInputRef.current?.click();
                    }}
                    title="Replace photo"
                    aria-label={`Replace photo for ${ch.title}`}
                    className="qt-tap w-9 h-9 rounded-lg border border-[var(--qt-border)] bg-white hover:bg-neutral-100 flex items-center justify-center text-[var(--qt-ink-2)] shrink-0"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => {
                      playTap();
                      setSelectedChallenge(ch);
                      fileInputRef.current?.click();
                    }}
                    className="qt-tap flex-1 min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                    style={{ background: "var(--state-accent)" }}
                  >
                    <Upload size={14} />
                    <span>Upload Picture</span>
                  </button>

                  <button
                    onClick={() => {
                      playTap();
                      handleSimulateCapture(ch);
                    }}
                    className="qt-tap min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold qt-pill hover:bg-neutral-50 flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles size={13} />
                    <span>Quick Simulate</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
