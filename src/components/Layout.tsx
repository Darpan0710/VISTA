import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  MapPin,
  Trophy,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  User,
  Swords
} from "lucide-react";
import { useGame } from "../context/GameContext";
import { getStateTheme } from "../data/themes";
import { playTap } from "../utils/audio";
import { DemoDrawer } from "./DemoDrawer";

export const Layout: React.FC = () => {
  const { state, destination, level, xp, soundEnabled, toggleSoundSetting, storageWarning } =
    useGame();
  const location = useLocation();
  const navigate = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);

  const theme = getStateTheme(state || "Gujarat");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleSoundToggle = () => {
    toggleSoundSetting();
  };

  const desktopNavItems = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/map", label: "QuestMap" },
    { to: "/quests", label: "Quests" },
    { to: "/moods", label: "Moods" },
    { to: "/passport", label: "Passport" }
  ];

  const mobileNavItems = [
    { to: "/dashboard", label: "Home", icon: Compass },
    { to: "/map", label: "QuestMap", icon: MapPin },
    { to: "/quests", label: "Quests", icon: Swords },
    { to: "/passport", label: "Passport", icon: BookOpen },
    { to: "/profile", label: "Profile", icon: User }
  ];

  return (
    <div
      className="min-h-screen flex flex-col font-sans selection:bg-[var(--qt-accent)] selection:text-white overflow-x-clip"
      style={
        {
          "--state-accent": theme.accent,
          "--state-accent-2": theme.accent2,
          "--state-ink": "#1E242B"
        } as React.CSSProperties
      }
    >
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[var(--qt-border)] transform-gpu">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => playTap()}
            className="qt-tap flex items-center gap-1.5 sm:gap-2 shrink-0 group min-h-[40px]"
          >
            <span className="text-xl transform group-hover:rotate-12 transition-transform">🧭</span>
            <div className="flex flex-col -space-y-0.5">
              <span className="font-display font-black text-[17px] sm:text-[18px] tracking-tight text-[var(--qt-ink)] whitespace-nowrap">
                VISTA
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--qt-accent)] whitespace-nowrap">
                India Edition
              </span>
            </div>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-4 lg:gap-6 text-xs lg:text-sm font-semibold text-[var(--qt-ink-2)]"
          >
            {desktopNavItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to === "/quests" && location.pathname.startsWith("/quest/"));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => playTap()}
                  className={`whitespace-nowrap shrink-0 py-1.5 transition-colors border-b-2 font-semibold ${
                    isActive
                      ? "text-[var(--state-accent)] border-[var(--state-accent)]"
                      : "border-transparent hover:text-[var(--qt-ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Destination Switcher */}
            {destination && (
              <button
                onClick={() => {
                  playTap();
                  navigate("/welcome");
                }}
                className="qt-tap hidden sm:flex md:hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold qt-pill hover:shadow-sm max-w-[190px]"
                style={{ color: theme.accent, borderColor: `${theme.accent}44` }}
                title={`${destination} · ${state}`}
              >
                <span className="shrink-0">{theme.emoji}</span>
                <span className="font-bold truncate">{destination}</span>
              </button>
            )}

            {/* Level & XP Badge */}
            {destination && (
              <Link
                to="/profile"
                onClick={() => playTap()}
                className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-transform hover:scale-105 whitespace-nowrap shrink-0 tabular-nums ${
                  location.pathname === "/profile" ? "ring-2 ring-[var(--state-accent)]/40" : ""
                }`}
                style={{ background: `${theme.accent}15`, color: theme.accent }}
              >
                <Trophy size={13} />
                <span>Lv {level.level}</span>
                <span className="opacity-40">|</span>
                <span>{xp} XP</span>
              </Link>
            )}

            {/* Sound Toggle */}
            <button
              onClick={handleSoundToggle}
              aria-label={soundEnabled ? "Mute audio" : "Enable sound effects"}
              title={soundEnabled ? "Mute audio" : "Enable sound effects"}
              className="qt-tap w-9 h-9 rounded-full flex items-center justify-center border border-[var(--qt-border)] bg-white text-[var(--qt-ink-2)] hover:text-[var(--qt-ink)] shrink-0"
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            {/* Demo Controls Trigger */}
            <button
              onClick={() => {
                playTap();
                setDemoOpen(true);
              }}
              className="qt-tap flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-bold text-white shadow-sm hover:brightness-105 shrink-0 whitespace-nowrap"
              style={{ background: "var(--qt-accent)" }}
            >
              <Sparkles size={13} />
              <span>Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Storage Quota Warning Banner */}
      {storageWarning && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 px-3 py-2 text-center text-xs text-amber-900 font-medium"
        >
          {storageWarning}
        </div>
      )}

      {/* Main Page Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-5 pb-24 md:pb-12 pt-2 sm:pt-3">
        <Outlet />
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden qt-safe-bottom pointer-events-none transform-gpu"
      >
        <div className="mx-2 sm:mx-3 mb-2 qt-card flex items-center justify-around px-1 sm:px-2 py-1 rounded-2xl shadow-xl pointer-events-auto bg-white/95 backdrop-blur-md">
          {mobileNavItems.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === "/quests" && location.pathname.startsWith("/quest/"));
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => playTap()}
                className={`qt-tap flex flex-col items-center justify-center flex-1 min-w-0 min-h-[44px] gap-0.5 px-1 py-1 rounded-xl transition-colors ${
                  isActive
                    ? "text-[var(--state-accent)] font-bold"
                    : "text-[var(--qt-ink-2)] font-medium hover:text-[var(--qt-ink)]"
                }`}
              >
                <Icon size={19} strokeWidth={isActive ? 2.6 : 2} className="shrink-0" />
                <span className="text-[10px] truncate max-w-full leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Demo Mode Drawer */}
      <DemoDrawer open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
};
