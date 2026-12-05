import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  History,
  Play,
  Pause,
  RotateCcw,
  Share2,
  Sparkles
} from "lucide-react";
import { useGame } from "../context/GameContext";
import { resolveDestination } from "../data/cities";
import { QuestMapSvg, CATEGORY_STYLES } from "../components/QuestMapSvg";
import { generateTravelSummary, getRandomShareCaption } from "../data/lore";
import { playTap } from "../utils/audio";

export const ReplayPage: React.FC = () => {
  const navigate = useNavigate();
  const gameState = useGame();
  const { destination, visited, quests } = gameState;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const cityData = useMemo(
    () => (destination ? resolveDestination(destination) : null),
    [destination]
  );

  const visitedPlaces = useMemo(() => {
    if (!cityData) return [];
    return cityData.places.filter((p) => visited[p.id]);
  }, [cityData, visited]);

  const activeTrailPlaces = useMemo(() => {
    if (visitedPlaces.length > 0) return visitedPlaces;
    return cityData ? cityData.places.slice(0, 3) : [];
  }, [visitedPlaces, cityData]);

  const shareCaption = useMemo(
    () => (cityData ? getRandomShareCaption(cityData.place) : ""),
    [cityData]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= activeTrailPlaces.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [isPlaying, activeTrailPlaces.length]);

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

  const theme = cityData.theme!;
  const completedQuestCount = Object.values(quests).filter((q) => q.completedAt).length;
  const kmEstimated = (activeTrailPlaces.length * 0.85).toFixed(1);
  const travelStory = `${generateTravelSummary(gameState)} ${shareCaption}`;
  const currentReplayPlace = activeTrailPlaces[currentStepIdx] || activeTrailPlaces[0];

  const handleShare = async () => {
    playTap();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `VISTA Quest Replay · ${cityData.place}`,
          text: travelStory,
          url: window.location.href
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(travelStory);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // clipboard blocked in sandbox
    }
  };

  return (
    <div className="py-4 space-y-4 max-w-3xl mx-auto">
      {/* Toast Notification */}
      {copied && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-neutral-900 text-white text-xs font-semibold shadow-2xl">
          ✓ Travel story copied to clipboard!
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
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
              <History size={20} className="shrink-0" style={{ color: "var(--state-accent)" }} />
              <span className="truncate">Quest Replay · {cityData.place}</span>
            </h1>
            <p className="text-xs text-[var(--qt-ink-2)] mt-0.5 sm:mt-1">
              Interactive timeline replay tracing every landmark and quest completed.
            </p>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="qt-tap flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl text-xs font-bold border border-[var(--qt-border)] bg-white hover:bg-neutral-50 shadow-sm self-start sm:self-auto shrink-0"
        >
          <Share2 size={13} />
          <span>Share</span>
        </button>
      </div>

      {/* Hero Stats Card */}
      <div className="qt-card overflow-hidden shadow-lg border border-[var(--qt-border)]">
        <div
          className="p-4 sm:p-5 relative text-white"
          style={{
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`
          }}
        >
          <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/80">
            Journey Highlights
          </div>
          <h2 className="font-display font-extrabold text-2xl mt-0.5">{cityData.place}</h2>

          <div className="grid grid-cols-3 gap-2 mt-3 sm:mt-4 pt-3 border-t border-white/20 text-center tabular-nums">
            <div>
              <div className="font-display font-extrabold text-xl sm:text-2xl">{visitedPlaces.length}</div>
              <div className="text-[10px] text-white/80 uppercase font-semibold">Stops Visited</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl sm:text-2xl">{completedQuestCount}</div>
              <div className="text-[10px] text-white/80 uppercase font-semibold">Quests Done</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl sm:text-2xl">{kmEstimated} km</div>
              <div className="text-[10px] text-white/80 uppercase font-semibold">Eco Distance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Replay Controls & Map */}
      <div className="qt-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)] tabular-nums">
            Step {Math.min(currentStepIdx + 1, Math.max(1, activeTrailPlaces.length))} of {activeTrailPlaces.length}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playTap();
                setCurrentStepIdx(0);
                setIsPlaying(false);
              }}
              aria-label="Reset replay"
              className="qt-tap w-9 h-9 rounded-full hover:bg-neutral-100 text-[var(--qt-ink-2)] flex items-center justify-center"
            >
              <RotateCcw size={15} />
            </button>
            <button
              onClick={() => {
                playTap();
                if (!isPlaying && currentStepIdx >= activeTrailPlaces.length - 1) {
                  setCurrentStepIdx(0);
                }
                setIsPlaying(!isPlaying);
              }}
              className="qt-tap px-4 min-h-[40px] rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm"
              style={{ background: "var(--state-accent)" }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? "Pause" : "Play Replay"}</span>
            </button>
          </div>
        </div>

        {/* Trail Map */}
        <QuestMapSvg
          places={activeTrailPlaces.slice(0, currentStepIdx + 1)}
          highlightPlaceId={currentReplayPlace?.id}
          height={290}
        />

        {/* Current Active Step Box */}
        {currentReplayPlace && (
          <div className="p-3.5 rounded-xl border border-[var(--qt-border)] bg-neutral-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-white shadow-sm shrink-0">
              {CATEGORY_STYLES[currentReplayPlace.category]?.emoji || "🏛️"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-xs sm:text-sm text-[var(--qt-ink)] truncate">
                {currentReplayPlace.name}
              </div>
              <div className="text-[11px] text-[var(--qt-ink-2)] mt-0.5 tabular-nums">
                {currentReplayPlace.category} · {currentReplayPlace.duration} · +{currentReplayPlace.xp} XP
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Generated Cultural Travel Chronicle */}
      <div className="qt-card p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)] mb-2 flex items-center gap-1.5">
          <Sparkles size={14} style={{ color: "var(--state-accent)" }} />
          <span>Explorer’s Journal</span>
        </h3>
        <p className="text-sm text-[var(--qt-ink)] leading-relaxed italic py-1">
          “{travelStory}”
        </p>
      </div>
    </div>
  );
};
