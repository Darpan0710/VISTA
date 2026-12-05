import React from "react";
import { Check, Lock } from "lucide-react";
import { Place } from "../data/cities";
import { useGame, getCurrentFormattedTime, isPlaceUnlocked } from "../context/GameContext";

export const CATEGORY_STYLES: Record<string, { emoji: string; color: string }> = {
  Heritage: { emoji: "🏛️", color: "#B8341E" },
  Food: { emoji: "🍽️", color: "#D97706" },
  Shopping: { emoji: "🛍️", color: "#8B3A62" },
  Photo: { emoji: "📸", color: "#1B5E8C" },
  Hidden: { emoji: "🔮", color: "#0D8A68" },
  Hotel: { emoji: "🛏️", color: "#5A6578" }
};

interface QuestMapSvgProps {
  places: Place[];
  onPick?: (place: Place) => void;
  height?: number | string;
  showTrail?: boolean;
  highlightPlaceId?: string;
}

export const QuestMapSvg: React.FC<QuestMapSvgProps> = ({
  places,
  onPick,
  height = 360,
  showTrail = true,
  highlightPlaceId
}) => {
  const { visited, trail, simTime, location } = useGame();
  const currentTime = getCurrentFormattedTime(simTime);

  const clampCoord = (val: number) => Math.min(88, Math.max(12, val));

  const trailPlaces = trail
    .map((t) => places.find((p) => p.id === t.id))
    .filter((p): p is Place => Boolean(p));

  const userPos = React.useMemo(() => {
    if (!location) return null;
    const geoPlaces = places.filter(
      (p): p is Place & { lat: number; lng: number } =>
        typeof p.lat === "number" && typeof p.lng === "number"
    );

    if (geoPlaces.length === 0) {
      return { x: 50, y: 50 };
    }

    let minLat = Math.min(...geoPlaces.map((p) => p.lat));
    let maxLat = Math.max(...geoPlaces.map((p) => p.lat));
    let minLng = Math.min(...geoPlaces.map((p) => p.lng));
    let maxLng = Math.max(...geoPlaces.map((p) => p.lng));

    const latPad = Math.max(0.02, (maxLat - minLat) * 0.25);
    const lngPad = Math.max(0.02, (maxLng - minLng) * 0.25);
    minLat -= latPad;
    maxLat += latPad;
    minLng -= lngPad;
    maxLng += lngPad;

    if (
      location.lat >= minLat - 0.1 &&
      location.lat <= maxLat + 0.1 &&
      location.lng >= minLng - 0.1 &&
      location.lng <= maxLng + 0.1
    ) {
      const x = Math.min(90, Math.max(10, ((location.lng - minLng) / (maxLng - minLng)) * 100));
      const y = Math.min(90, Math.max(10, 100 - ((location.lat - minLat) / (maxLat - minLat)) * 100));
      return { x: Math.round(x), y: Math.round(y) };
    }
    return { x: 50, y: 50 };
  }, [location, places]);

  return (
    <div
      className="qt-map-canvas rounded-2xl relative overflow-hidden border border-[var(--qt-border)] select-none shadow-inner w-full"
      style={{
        height: typeof height === "number" ? `${height}px` : height,
        minHeight: "240px",
        maxHeight: "65vh"
      }}
    >
      {/* Compass */}
      <div className="absolute top-3 right-3 text-[var(--qt-map-line)] opacity-80 pointer-events-none">
        <span className="text-2xl sm:text-3xl filter drop-shadow-sm">🧭</span>
      </div>

      {/* Map Tagline */}
      <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 text-[9px] sm:text-[10px] font-bold tracking-widest text-[#8b7e6d] opacity-75 pointer-events-none uppercase">
        VISTA · Illustrated Adventure Map
      </div>

      {/* Polyline Trail of Visited Places */}
      {showTrail && trailPlaces.length > 1 && (
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points={trailPlaces.map((p) => `${clampCoord(p.x)},${clampCoord(p.y)}`).join(" ")}
            fill="none"
            stroke="var(--state-accent, #e05a47)"
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="4 6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      )}

      {/* User Live GPS Marker */}
      {userPos && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20"
          style={{ left: `${userPos.x}%`, top: `${userPos.y}%` }}
        >
          <span className="w-10 h-10 rounded-full bg-blue-500/30 animate-ping pointer-events-none will-change-transform absolute" />
          <span className="w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-xl flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
          </span>
          <span className="mt-1 text-[9px] font-black tracking-tight px-1.5 py-0.5 rounded-full bg-blue-700 text-white shadow-md whitespace-nowrap">
            📍 YOU
          </span>
        </div>
      )}

      {/* Landmarks / Pins */}
      {places.map((place) => {
        const cat = CATEGORY_STYLES[place.category] || CATEGORY_STYLES.Heritage;
        const isVisited = Boolean(visited[place.id]);
        const unlocked = isPlaceUnlocked(place.unlock, currentTime);
        const isHighlighted = highlightPlaceId === place.id;

        return (
          <button
            key={place.id}
            onClick={() => onPick && onPick(place)}
            aria-label={place.name}
            title={place.name}
            className={`qt-tap absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none ${
              isHighlighted ? "z-30" : "z-10"
            }`}
            style={{ left: `${clampCoord(place.x)}%`, top: `${clampCoord(place.y)}%` }}
          >
            {unlocked && !isVisited && (
              <span
                className="absolute w-10 h-10 rounded-full animate-pulse opacity-25 pointer-events-none"
                style={{ background: cat.color }}
              />
            )}

            <span
              className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base shadow-lg border-2 border-white transition-transform group-hover:scale-110 ${
                isVisited ? "ring-2 ring-emerald-500" : isHighlighted ? "ring-2 ring-amber-400 scale-110" : ""
              }`}
              style={{
                background: isVisited ? "var(--state-accent, #0D8A68)" : "#ffffff",
                opacity: unlocked ? 1 : 0.65
              }}
            >
              {isVisited ? (
                <Check size={17} className="text-white stroke-[3]" />
              ) : (
                <span className="leading-none">{cat.emoji}</span>
              )}
            </span>

            {!unlocked && (
              <span className="mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--qt-ink)] text-white flex items-center gap-1 shadow-sm whitespace-nowrap">
                <Lock size={9} />
                <span>{place.unlock}</span>
              </span>
            )}

            {unlocked && (
              <span className="mt-1 text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full bg-white/95 text-[var(--qt-ink)] shadow-md border border-[var(--qt-border)] max-w-[78px] sm:max-w-[100px] truncate">
                {place.name}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
