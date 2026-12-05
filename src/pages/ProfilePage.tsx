import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Edit2,
  Check,
  Volume2,
  VolumeX,
  Bookmark
} from "lucide-react";
import { useGame } from "../context/GameContext";
import { playTap } from "../utils/audio";

const AVATAR_OPTIONS = ["🧭", "🦚", "🐪", "🛶", "🌾", "🐯", "🛕", "🐘", "🕌", "🏔️", "🌴", "🦏"];

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    updateProfile,
    level,
    xp,
    greenXp,
    stamps,
    visited,
    quests,
    savedPlaces,
    resetProgress,
    soundEnabled,
    toggleSoundSetting
  } = useGame();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedQuestsCount = Object.values(quests).filter((q) => q.completedAt).length;
  const placesCount = Object.keys(visited).length;

  const handleSaveName = () => {
    playTap();
    const cleaned = nameInput.trim().slice(0, 32);
    if (cleaned) {
      updateProfile({ name: cleaned });
    }
    setIsEditingName(false);
  };

  const handlePickAvatar = (avatar: string) => {
    playTap();
    updateProfile({ avatar });
  };

  const handleToggleSound = () => {
    toggleSoundSetting();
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
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)] leading-tight flex items-center gap-2">
            <User size={22} className="shrink-0" style={{ color: "var(--state-accent)" }} />
            <span className="truncate">Explorer Profile</span>
          </h1>
          <p className="text-xs text-[var(--qt-ink-2)] mt-0.5">
            Manage your credentials, ranks, and collected souvenirs.
          </p>
        </div>
      </div>

      {/* Main Profile Info Card */}
      <div className="qt-card p-4 sm:p-5">
        <div className="flex items-start gap-3.5 sm:gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shrink-0 bg-neutral-100 shadow-sm border border-[var(--qt-border)]">
            {user.avatar}
          </div>

          <div className="flex-1 min-w-0">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  maxLength={32}
                  aria-label="Explorer display name"
                  className="flex-1 min-w-0 px-3 min-h-[40px] rounded-xl text-base sm:text-sm border border-[var(--qt-border)] font-bold outline-none focus:border-[var(--qt-accent)]"
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  aria-label="Save name"
                  className="qt-tap w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-[var(--qt-ink)] truncate">
                  {user.name}
                </h2>
                <button
                  onClick={() => {
                    playTap();
                    setNameInput(user.name);
                    setIsEditingName(true);
                  }}
                  aria-label="Edit explorer name"
                  className="qt-tap text-[var(--qt-ink-2)] hover:text-[var(--qt-ink)] w-9 h-9 rounded-full flex items-center justify-center hover:bg-neutral-100 shrink-0"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs tabular-nums">
              <span className="font-bold" style={{ color: "var(--state-accent)" }}>
                Lv {level.level} {level.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[var(--qt-ink-2)]">{xp} Total XP</span>
            </div>

            {/* Level XP Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-[var(--qt-ink-2)] font-semibold mb-1 tabular-nums">
                <span>Rank Progress</span>
                <span>
                  {level.next ? `${level.next.min - xp} XP to ${level.next.name}` : "Maximum Level!"}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--qt-border)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.round(level.progress * 100)}%`,
                    background: "var(--state-accent)"
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Customization Choices */}
        <div className="mt-4 pt-4 border-t border-[var(--qt-border)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--qt-ink-2)] mb-2">
            Choose Explorer Icon
          </div>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map((av) => (
              <button
                key={av}
                onClick={() => handlePickAvatar(av)}
                className={`qt-tap w-11 h-11 rounded-xl flex items-center justify-center text-lg border transition-all ${
                  user.avatar === av
                    ? "border-[var(--state-accent)] bg-neutral-100 shadow-sm scale-105"
                    : "border-[var(--qt-border)] bg-white hover:bg-neutral-50"
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Explorer Career Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
        <div className="qt-card p-3.5 text-center">
          <div className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)]">
            {placesCount}
          </div>
          <div className="text-[10px] text-[var(--qt-ink-2)] uppercase font-bold mt-0.5">
            Places Discovered
          </div>
        </div>
        <div className="qt-card p-3.5 text-center">
          <div className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)]">
            {completedQuestsCount}
          </div>
          <div className="text-[10px] text-[var(--qt-ink-2)] uppercase font-bold mt-0.5">
            Quests Completed
          </div>
        </div>
        <div className="qt-card p-3.5 text-center">
          <div className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)]">
            {stamps.length}
          </div>
          <div className="text-[10px] text-[var(--qt-ink-2)] uppercase font-bold mt-0.5">
            Passport Stamps
          </div>
        </div>
        <div className="qt-card p-3.5 text-center">
          <div className="font-display font-extrabold text-xl sm:text-2xl text-emerald-600">
            {greenXp}
          </div>
          <div className="text-[10px] text-[var(--qt-ink-2)] uppercase font-bold mt-0.5">
            Green XP
          </div>
        </div>
      </div>

      {/* Bookmarked Places */}
      <div className="qt-card p-4 sm:p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)] mb-2.5 flex items-center gap-1.5 tabular-nums">
          <Bookmark size={14} /> Saved Landmarks ({savedPlaces.length})
        </h3>
        {savedPlaces.length === 0 ? (
          <p className="text-xs text-[var(--qt-ink-2)] py-2">
            No saved places yet. Tap the bookmark icon in any landmark card to save it.
          </p>
        ) : (
          <div className="space-y-2">
            {savedPlaces.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl border border-[var(--qt-border)] bg-neutral-50 flex items-center justify-between text-xs min-w-0 gap-2"
              >
                <span className="font-bold text-[var(--qt-ink)] truncate min-w-0">{p.name}</span>
                <span className="text-[11px] font-semibold text-[var(--qt-ink-2)] shrink-0">
                  {p.category}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settings & Reset */}
      <div className="qt-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="text-xs font-bold text-[var(--qt-ink)]">Sound Effects</span>
          </div>
          <button
            onClick={handleToggleSound}
            className={`qt-tap px-4 min-h-[40px] rounded-full text-xs font-bold ${
              soundEnabled ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-600"
            }`}
          >
            {soundEnabled ? "Enabled" : "Muted"}
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--qt-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="text-xs font-bold text-red-600">Reset Explorer State</div>
            <div className="text-[11px] text-[var(--qt-ink-2)]">
              Clears all progress, badges, and passport stamps.
            </div>
          </div>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="qt-tap px-4 min-h-[40px] rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 self-start sm:self-auto shrink-0"
            >
              Reset All
            </button>
          ) : (
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="qt-tap px-4 min-h-[40px] rounded-xl text-xs font-bold text-white bg-red-600 shadow-sm"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="qt-tap px-3 min-h-[40px] rounded-xl text-xs font-semibold bg-neutral-100 text-[var(--qt-ink-2)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
