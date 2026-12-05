import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef
} from "react";
import { Place, Quest } from "../data/cities";
import {
  isSoundEnabled,
  toggleSound,
  playLevelUp,
  playStamp,
  playSuccess,
  playTap,
  playUnlock
} from "../utils/audio";

export interface LevelInfo {
  name: string;
  level: number;
  progress: number;
  next?: { name: string; min: number };
  current: { name: string; min: number };
}

export const LEVELS = [
  { name: "Explorer", min: 0 },
  { name: "Adventurer", min: 120 },
  { name: "Pathfinder", min: 320 },
  { name: "Trailblazer", min: 620 },
  { name: "Master Explorer", min: 1000 }
];

export function calculateLevel(xp: number): LevelInfo {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.min) current = lvl;
  }
  const idx = LEVELS.indexOf(current);
  const next = LEVELS[idx + 1];
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1;
  return {
    name: current.name,
    level: idx + 1,
    progress: Math.min(1, Math.max(0, progress)),
    next,
    current
  };
}

export interface UserProfile {
  name: string;
  avatar: string;
  isGuest: boolean;
  city?: string;
  bio?: string;
}

export interface TrailPoint {
  id: string;
  name: string;
  time: string;
  category: string;
  xp: number;
  x?: number;
  y?: number;
}

export interface QuestProgress {
  steps: boolean[];
  completedAt?: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  isSimulated?: boolean;
  label?: string;
}

export interface GameState {
  user: UserProfile;
  xp: number;
  greenXp: number;
  visited: Record<string, { timestamp: string }>;
  quests: Record<string, QuestProgress>;
  badges: string[];
  stamps: string[];
  photos: Record<string, string>;
  trail: TrailPoint[];
  destination: string | null;
  state: string | null;
  simTime: string | null;
  mood: string | null;
  travelMode: string | null;
  team: string | null;
  savedPlaces: Array<{ id: string; name: string; category: string }>;
  secretUnlocked: boolean;
  secretsUnlocked: Record<string, boolean>;
  redeemedPartners: string[];
  ecoTrips: string[];
  location: UserLocation | null;
  locationPermission: "prompt" | "granted" | "denied" | "unavailable";
}

export interface GameContextType extends GameState {
  level: LevelInfo;
  soundEnabled: boolean;
  storageWarning: string | null;
  toggleSoundSetting: () => boolean;
  setDestination: (place: string, stateName: string) => void;
  visitPlace: (place: Place) => boolean;
  addXp: (amount: number) => void;
  addGreenXp: (amount: number) => void;
  completeQuestStep: (questId: string, stepIndex: number, xpReward?: number) => boolean;
  completeQuest: (quest: Quest) => boolean;
  submitPhoto: (photoKey: string, photoUrl: string, xp?: number) => boolean;
  unlockSecret: (cityKey?: string, xpReward?: number) => boolean;
  redeemPartner: (partnerId: string, xpReward?: number) => boolean;
  logEcoTrip: (cityKey: string, modeId: string, xpReward: number, badgeName?: string) => boolean;
  setSimTime: (time: string | null) => void;
  setMood: (mood: string | null) => void;
  setTravelMode: (mode: string | null) => void;
  setTeam: (team: string | null) => void;
  savePlace: (place: { id: string; name: string; category: string }) => void;
  addBadge: (badge: string) => void;
  addStamp: (stamp: string) => void;
  resetProgress: () => void;
  completeSampleQuest: () => void;
  updateProfile: (user: Partial<UserProfile>) => void;
  requestGps: () => Promise<UserLocation | null>;
  simulateLocation: (lat: number, lng: number, label?: string) => void;
  clearLocation: () => void;
}

const STORAGE_KEY = "vista_quest_state_v1";
const LEGACY_STORAGE_KEY = "questtrail_state_v1";

const INITIAL_STATE: GameState = {
  user: { name: "Guest Explorer", avatar: "🧭", isGuest: true },
  xp: 0,
  greenXp: 0,
  visited: {},
  quests: {},
  badges: [],
  stamps: [],
  photos: {},
  trail: [],
  destination: "Ahmedabad",
  state: "Gujarat",
  simTime: null,
  mood: null,
  travelMode: null,
  team: null,
  savedPlaces: [],
  secretUnlocked: false,
  secretsUnlocked: {},
  redeemedPartners: [],
  ecoTrips: [],
  location: null,
  locationPermission: "prompt"
};

export function normalizeCityKey(cityName?: string | null): string {
  return (cityName || "ahmedabad").trim().toLowerCase();
}

function getInitialState(): GameState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameState>;
      const merged: GameState = {
        ...INITIAL_STATE,
        ...parsed,
        user: { ...INITIAL_STATE.user, ...(parsed.user || {}) },
        visited: parsed.visited && typeof parsed.visited === "object" ? parsed.visited : {},
        quests: parsed.quests && typeof parsed.quests === "object" ? parsed.quests : {},
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
        photos: parsed.photos && typeof parsed.photos === "object" ? parsed.photos : {},
        trail: Array.isArray(parsed.trail) ? parsed.trail : [],
        savedPlaces: Array.isArray(parsed.savedPlaces) ? parsed.savedPlaces : [],
        secretsUnlocked:
          parsed.secretsUnlocked && typeof parsed.secretsUnlocked === "object"
            ? parsed.secretsUnlocked
            : {},
        redeemedPartners: Array.isArray(parsed.redeemedPartners) ? parsed.redeemedPartners : [],
        ecoTrips: Array.isArray(parsed.ecoTrips) ? parsed.ecoTrips : []
      };
      return merged;
    }
  } catch {
    // fallback to clean initial state on corrupt JSON
  }
  return INITIAL_STATE;
}

function parseMinutes(timeStr: string): number | null {
  const parts = timeStr.split(":");
  if (parts.length !== 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
}

export function getCurrentFormattedTime(simTime?: string | null): string {
  if (simTime) return simTime;
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function isPlaceUnlocked(unlockTime: string, currentTime: string): boolean {
  if (!unlockTime || unlockTime === "00:00") return true;
  const unlockMins = parseMinutes(unlockTime);
  const currentMins = parseMinutes(currentTime);
  if (unlockMins === null || currentMins === null) {
    return currentTime >= unlockTime;
  }
  // Night-unlock venues (18:00+) stay unlocked past midnight (00:00-03:59)
  if (unlockMins >= 18 * 60 && currentMins < 4 * 60) {
    return currentMins + 24 * 60 >= unlockMins;
  }
  return currentMins >= unlockMins;
}

export function isNightTime(timeString: string): boolean {
  const hr = parseInt(timeString.split(":")[0], 10);
  return hr >= 19 || hr < 6;
}

export function getNowTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(getInitialState);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(isSoundEnabled);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  useEffect(() => {
    const onSoundChange = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === "boolean") {
        setSoundEnabled(detail);
      } else {
        setSoundEnabled(isSoundEnabled());
      }
    };
    window.addEventListener("vista:sound-change", onSoundChange);
    return () => window.removeEventListener("vista:sound-change", onSoundChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning(null);
    } catch {
      // If storage quota is exceeded (e.g., large photos), persist core progress without heavy image data URLs
      try {
        const trimmedPhotos: Record<string, string> = {};
        for (const [k, v] of Object.entries(state.photos)) {
          if (v.length < 40000) trimmedPhotos[k] = v;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, photos: trimmedPhotos }));
        setStorageWarning(
          "Browser storage is nearly full; large photos stay in this session while XP and badges remain saved."
        );
      } catch {
        setStorageWarning("Unable to save progress to browser storage.");
      }
    }
  }, [state]);

  const toggleSoundSetting = useCallback(() => {
    const next = toggleSound();
    setSoundEnabled(next);
    return next;
  }, []);

  const update = useCallback((updater: (prev: GameState) => Partial<GameState>) => {
    setState((prev) => ({ ...prev, ...updater(prev) }));
  }, []);

  const playXpChime = useCallback((prevXp: number, delta: number) => {
    if (delta <= 0) return;
    const currentLvl = calculateLevel(prevXp);
    const nextLvl = calculateLevel(prevXp + delta);
    if (nextLvl.level > currentLvl.level) {
      playLevelUp();
    } else {
      playSuccess();
    }
  }, []);

  const addXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      playXpChime(stateRef.current.xp, amount);
      update((prev) => ({ xp: prev.xp + amount }));
    },
    [playXpChime, update]
  );

  const addGreenXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      playXpChime(stateRef.current.xp, amount);
      update((prev) => ({ greenXp: prev.greenXp + amount, xp: prev.xp + amount }));
    },
    [playXpChime, update]
  );

  const setDestination = useCallback(
    (place: string, stateName: string) => {
      playTap();
      update(() => ({
        destination: place,
        state: stateName
      }));
    },
    [update]
  );

  const visitPlace = useCallback(
    (place: Place): boolean => {
      if (stateRef.current.visited[place.id]) return false;
      const gain = place.xp || 50;
      playXpChime(stateRef.current.xp, gain);
      update((prev) => {
        if (prev.visited[place.id]) return {};
        const timeNow = getNowTimeString();
        const newTrailPoint: TrailPoint = {
          id: place.id,
          name: place.name,
          time: timeNow,
          category: place.category,
          xp: place.xp,
          x: place.x,
          y: place.y
        };
        return {
          visited: { ...prev.visited, [place.id]: { timestamp: timeNow } },
          trail: [...prev.trail, newTrailPoint],
          xp: prev.xp + gain
        };
      });
      return true;
    },
    [playXpChime, update]
  );

  const completeQuestStep = useCallback(
    (questId: string, stepIndex: number, xpReward = 25): boolean => {
      if (stateRef.current.quests[questId]?.steps?.[stepIndex]) return false;
      playXpChime(stateRef.current.xp, xpReward);
      update((prev) => {
        const quest = prev.quests[questId] || { steps: [] };
        if (quest.steps[stepIndex]) return {};
        const newSteps = [...quest.steps];
        newSteps[stepIndex] = true;
        return {
          quests: {
            ...prev.quests,
            [questId]: { ...quest, steps: newSteps }
          },
          xp: prev.xp + xpReward
        };
      });
      return true;
    },
    [playXpChime, update]
  );

  const requestGps = useCallback(async (): Promise<UserLocation | null> => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      update(() => ({ locationPermission: "unavailable" }));
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const detected: UserLocation = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            isSimulated: false,
            label: "Live Device GPS"
          };
          update(() => ({
            location: detected,
            locationPermission: "granted"
          }));
          resolve(detected);
        },
        (err) => {
          if (err.code === 1) {
            update(() => ({
              locationPermission: "denied",
              location: null
            }));
          } else {
            update(() => ({
              locationPermission: "unavailable",
              location: null
            }));
          }
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }, [update]);

  const simulateLocation = useCallback(
    (lat: number, lng: number, label = "Simulated Location") => {
      playTap();
      update(() => ({
        location: {
          lat,
          lng,
          accuracy: 10,
          isSimulated: true,
          label
        },
        locationPermission: "granted"
      }));
    },
    [update]
  );

  const clearLocation = useCallback(() => {
    update(() => ({
      location: null,
      locationPermission: "prompt"
    }));
  }, [update]);

  const completeQuest = useCallback(
    (quest: Quest): boolean => {
      if (stateRef.current.quests[quest.id]?.completedAt) return false;
      playStamp();
      update((prev) => {
        if (prev.quests[quest.id]?.completedAt) return {};
        const badges = prev.badges.includes(quest.badge) ? prev.badges : [...prev.badges, quest.badge];
        const stamps = prev.stamps.includes(quest.stamp) ? prev.stamps : [...prev.stamps, quest.stamp];
        const completedSteps = quest.steps.map(() => true);
        return {
          quests: {
            ...prev.quests,
            [quest.id]: { steps: completedSteps, completedAt: getNowTimeString() }
          },
          xp: prev.xp + (quest.xp || 100),
          badges,
          stamps
        };
      });
      return true;
    },
    [update]
  );

  const submitPhoto = useCallback(
    (photoKey: string, photoUrl: string, xpGain = 40): boolean => {
      const alreadySubmitted = Boolean(stateRef.current.photos[photoKey]);
      const awarded = alreadySubmitted ? 0 : xpGain;
      playXpChime(stateRef.current.xp, awarded);
      update((prev) => {
        const hadPhoto = Boolean(prev.photos[photoKey]);
        return {
          photos: { ...prev.photos, [photoKey]: photoUrl },
          xp: prev.xp + (hadPhoto ? 0 : xpGain)
        };
      });
      return !alreadySubmitted;
    },
    [playXpChime, update]
  );

  const unlockSecret = useCallback(
    (cityKey?: string, xpReward = 80): boolean => {
      const key = normalizeCityKey(cityKey || stateRef.current.destination);
      if (stateRef.current.secretsUnlocked[key]) return false;
      playUnlock();
      update((prev) => {
        if (prev.secretsUnlocked[key]) return {};
        const badges = prev.badges.includes("Hidden Seeker")
          ? prev.badges
          : [...prev.badges, "Hidden Seeker"];
        return {
          secretUnlocked: true,
          secretsUnlocked: { ...prev.secretsUnlocked, [key]: true },
          badges,
          xp: prev.xp + xpReward
        };
      });
      return true;
    },
    [update]
  );

  const redeemPartner = useCallback(
    (partnerId: string, xpReward = 30): boolean => {
      if (stateRef.current.redeemedPartners.includes(partnerId)) return false;
      playXpChime(stateRef.current.xp, xpReward);
      update((prev) => {
        if (prev.redeemedPartners.includes(partnerId)) return {};
        const badges = prev.badges.includes("Quest Partner")
          ? prev.badges
          : [...prev.badges, "Quest Partner"];
        return {
          redeemedPartners: [...prev.redeemedPartners, partnerId],
          badges,
          xp: prev.xp + xpReward
        };
      });
      return true;
    },
    [playXpChime, update]
  );

  const logEcoTrip = useCallback(
    (cityKey: string, modeId: string, xpReward: number, badgeName?: string): boolean => {
      const tripKey = `${normalizeCityKey(cityKey)}:${modeId}`;
      if (stateRef.current.ecoTrips.includes(tripKey)) return false;
      playXpChime(stateRef.current.xp, xpReward);
      update((prev) => {
        if (prev.ecoTrips.includes(tripKey)) return {};
        const badges =
          badgeName && !prev.badges.includes(badgeName) ? [...prev.badges, badgeName] : prev.badges;
        return {
          ecoTrips: [...prev.ecoTrips, tripKey],
          greenXp: prev.greenXp + xpReward,
          xp: prev.xp + xpReward,
          badges
        };
      });
      return true;
    },
    [playXpChime, update]
  );

  const setSimTime = useCallback(
    (time: string | null) => {
      playTap();
      update(() => ({ simTime: time }));
    },
    [update]
  );

  const setMood = useCallback(
    (mood: string | null) => {
      playTap();
      update(() => ({ mood }));
    },
    [update]
  );

  const setTravelMode = useCallback(
    (mode: string | null) => {
      playTap();
      update(() => ({ travelMode: mode }));
    },
    [update]
  );

  const setTeam = useCallback(
    (team: string | null) => {
      playTap();
      update(() => ({ team }));
    },
    [update]
  );

  const savePlace = useCallback(
    (place: { id: string; name: string; category: string }) => {
      playTap();
      update((prev) => {
        if (prev.savedPlaces.some((p) => p.id === place.id)) {
          return {
            savedPlaces: prev.savedPlaces.filter((p) => p.id !== place.id)
          };
        }
        return {
          savedPlaces: [...prev.savedPlaces, place]
        };
      });
    },
    [update]
  );

  const addBadge = useCallback(
    (badge: string) => {
      if (stateRef.current.badges.includes(badge)) return;
      playSuccess();
      update((prev) => ({
        badges: prev.badges.includes(badge) ? prev.badges : [...prev.badges, badge]
      }));
    },
    [update]
  );

  const addStamp = useCallback(
    (stamp: string) => {
      if (stateRef.current.stamps.includes(stamp)) return;
      playStamp();
      update((prev) => ({
        stamps: prev.stamps.includes(stamp) ? prev.stamps : [...prev.stamps, stamp]
      }));
    },
    [update]
  );

  const resetProgress = useCallback(() => {
    playTap();
    setState((prev) => ({
      ...INITIAL_STATE,
      destination: prev.destination,
      state: prev.state,
      user: prev.user
    }));
  }, []);

  const completeSampleQuest = useCallback(() => {
    const demoBadge = "Demo Pathfinder";
    const demoStamp = "Demo Stamp";
    if (stateRef.current.stamps.includes(demoStamp)) {
      playTap();
      return;
    }
    playStamp();
    update((prev) => {
      if (prev.stamps.includes(demoStamp)) return {};
      return {
        xp: prev.xp + 120,
        greenXp: prev.greenXp + 20,
        badges: prev.badges.includes(demoBadge) ? prev.badges : [...prev.badges, demoBadge],
        stamps: prev.stamps.includes(demoStamp) ? prev.stamps : [...prev.stamps, demoStamp]
      };
    });
  }, [update]);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      playTap();
      update((prev) => ({
        user: { ...prev.user, ...patch }
      }));
    },
    [update]
  );

  const level = useMemo(() => calculateLevel(state.xp), [state.xp]);

  const contextValue: GameContextType = useMemo(
    () => ({
      ...state,
      level,
      soundEnabled,
      storageWarning,
      toggleSoundSetting,
      setDestination,
      visitPlace,
      addXp,
      addGreenXp,
      completeQuestStep,
      completeQuest,
      submitPhoto,
      unlockSecret,
      redeemPartner,
      logEcoTrip,
      setSimTime,
      setMood,
      setTravelMode,
      setTeam,
      savePlace,
      addBadge,
      addStamp,
      resetProgress,
      completeSampleQuest,
      updateProfile,
      requestGps,
      simulateLocation,
      clearLocation
    }),
    [
      state,
      level,
      soundEnabled,
      storageWarning,
      toggleSoundSetting,
      setDestination,
      visitPlace,
      addXp,
      addGreenXp,
      completeQuestStep,
      completeQuest,
      submitPhoto,
      unlockSecret,
      redeemPartner,
      logEcoTrip,
      setSimTime,
      setMood,
      setTravelMode,
      setTeam,
      savePlace,
      addBadge,
      addStamp,
      resetProgress,
      completeSampleQuest,
      updateProfile,
      requestGps,
      simulateLocation,
      clearLocation
    ]
  );

  return <GameContext.Provider value={contextValue}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return ctx;
}
