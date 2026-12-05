import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Navigation,
  Clock,
  Leaf
} from "lucide-react";
import { useGame, normalizeCityKey } from "../context/GameContext";
import { resolveDestination, Place } from "../data/cities";
import { CATEGORY_STYLES, QuestMapSvg } from "../components/QuestMapSvg";
import { LandmarkModal } from "../components/LandmarkModal";
import { playTap } from "../utils/audio";

const MOODS = [
  { id: "Foodie", label: "Foodie", emoji: "🍽️" },
  { id: "History", label: "History", emoji: "📜" },
  { id: "Aesthetic", label: "Aesthetic", emoji: "🎨" },
  { id: "Chill", label: "Chill", emoji: "😌" },
  { id: "Night", label: "Night", emoji: "🌙" },
  { id: "Date", label: "Date", emoji: "💑" },
  { id: "Family", label: "Family", emoji: "👨‍👩‍👧" },
  { id: "Budget", label: "Budget", emoji: "💰" }
];

const GREEN_TRAVEL_MODES = [
  { id: "walk", label: "Walking", emoji: "🚶", greenXp: 20, badge: "Green Walker" },
  { id: "cycle", label: "Cycling", emoji: "🚲", greenXp: 15, badge: "Cycle Trailblazer" },
  { id: "transit", label: "Transit", emoji: "🚌", greenXp: 10, badge: "Eco Rider" }
];

export const MoodRoutesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    destination,
    mood,
    setMood,
    travelMode,
    setTravelMode,
    ecoTrips,
    logEcoTrip
  } = useGame();

  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [justLogged, setJustLogged] = useState(false);

  const cityData = useMemo(
    () => (destination ? resolveDestination(destination) : null),
    [destination]
  );

  const activeMood = mood || "Foodie";
  const activeTravelMode = travelMode || "walk";

  const matchedPlaces = useMemo(() => {
    if (!cityData) return [];
    return cityData.places.filter(
      (p) => p.moods?.some((m) => m.toLowerCase() === activeMood.toLowerCase())
    );
  }, [cityData, activeMood]);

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

  const selectedTravel =
    GREEN_TRAVEL_MODES.find((m) => m.id === activeTravelMode) || GREEN_TRAVEL_MODES[0];

  const cityKey = normalizeCityKey(cityData.place);
  const isModeLogged = ecoTrips.includes(`${cityKey}:${selectedTravel.id}`);

  const handleLogEcoTrip = () => {
    const awarded = logEcoTrip(
      cityKey,
      selectedTravel.id,
      selectedTravel.greenXp,
      selectedTravel.badge
    );
    if (awarded) {
      setJustLogged(true);
      setTimeout(() => setJustLogged(false), 3000);
    }
  };

  return (
    <div className="py-4 space-y-5 max-w-4xl mx-auto">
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
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--qt-ink)] leading-tight truncate">
            Mood Routes · {cityData.place}
          </h1>
          <p className="text-xs text-[var(--qt-ink-2)] mt-0.5 sm:mt-1">
            Pick your travel vibe to generate a customized walking itinerary.
          </p>
        </div>
      </div>

      {/* Mood Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto qt-no-scrollbar pb-1">
        {MOODS.map((m) => {
          const isSelected = activeMood.toLowerCase() === m.id.toLowerCase();
          return (
            <button
              key={m.id}
              onClick={() => {
                playTap();
                setMood(m.id);
              }}
              className="qt-tap shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm whitespace-nowrap"
              style={{
                background: isSelected ? "var(--state-accent)" : "white",
                color: isSelected ? "#ffffff" : "var(--qt-ink)",
                border: `1px solid ${isSelected ? "var(--state-accent)" : "var(--qt-border)"}`
              }}
            >
              <span>{m.emoji}</span> <span className="ml-1">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive Split on Desktop: Map + Green Travel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7">
          <QuestMapSvg
            places={matchedPlaces.length > 0 ? matchedPlaces : cityData.places}
            onPick={setSelectedPlace}
            height={320}
          />
        </div>

        {/* Green Travel Mode Selector */}
        <div className="lg:col-span-5 qt-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <Leaf size={16} className="text-emerald-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink)]">
                  Green Travel Bonus
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                +{selectedTravel.greenXp} XP / Trip
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3">
              {GREEN_TRAVEL_MODES.map((mode) => {
                const isChosen = activeTravelMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => {
                      playTap();
                      setTravelMode(mode.id);
                    }}
                    className={`qt-tap p-2.5 min-h-[76px] rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                      isChosen
                        ? "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-sm"
                        : "border-[var(--qt-border)] bg-white text-[var(--qt-ink-2)]"
                    }`}
                  >
                    <div className="text-lg">{mode.emoji}</div>
                    <div className="text-xs font-bold mt-0.5 truncate max-w-full">{mode.label}</div>
                    <div className="text-[10px] opacity-75 tabular-nums">+{mode.greenXp} XP</div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleLogEcoTrip}
            disabled={isModeLogged || justLogged}
            className="qt-tap mt-4 w-full min-h-[44px] py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 flex items-center justify-center gap-1.5 shadow-sm transition-all"
          >
            {isModeLogged || justLogged ? (
              <>
                <CheckCircle2 size={15} />
                <span>
                  {selectedTravel.label} Logged in {cityData.place} (+{selectedTravel.greenXp} Green XP)
                </span>
              </>
            ) : (
              <>
                <Navigation size={14} />
                <span>Log Eco Journey via {selectedTravel.label}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Itinerary Stops */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qt-ink-2)]">
          Curated {activeMood} Stops ({matchedPlaces.length})
        </h3>

        {matchedPlaces.length === 0 ? (
          <div className="qt-card p-6 text-center text-xs text-[var(--qt-ink-2)]">
            No specific stops tagged #{activeMood} in {cityData.place}. Pick another mood or explore freely on the QuestMap!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchedPlaces.map((place, idx) => {
              const cat = CATEGORY_STYLES[place.category] || CATEGORY_STYLES.Heritage;
              return (
                <button
                  key={place.id}
                  onClick={() => {
                    playTap();
                    setSelectedPlace(place);
                  }}
                  className="qt-tap text-left qt-card p-4 hover:shadow-sm transition-shadow flex items-start gap-3 w-full min-w-0"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-sm tabular-nums"
                    style={{ background: `${cat.color}18`, color: cat.color }}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base shrink-0">{cat.emoji}</span>
                      <span className="font-bold text-sm text-[var(--qt-ink)] truncate">
                        {place.name}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--qt-ink-2)] mt-1 line-clamp-2">{place.story}</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-[var(--qt-ink-2)] font-semibold tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {place.duration}
                      </span>
                      <span className="text-[var(--state-accent)]">+{place.xp} XP</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <LandmarkModal
        place={selectedPlace}
        open={Boolean(selectedPlace)}
        onOpenChange={(open) => !open && setSelectedPlace(null)}
      />
    </div>
  );
};
