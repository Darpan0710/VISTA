import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GameProvider } from "./context/GameContext";
import { Layout } from "./components/Layout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./pages/Home";

const Welcome = lazy(() => import("./pages/Welcome").then((m) => ({ default: m.Welcome })));
const Dashboard = lazy(() => import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })));
const MapPage = lazy(() => import("./pages/MapPage").then((m) => ({ default: m.MapPage })));
const QuestsPage = lazy(() => import("./pages/QuestsPage").then((m) => ({ default: m.QuestsPage })));
const QuestDetailPage = lazy(() =>
  import("./pages/QuestDetailPage").then((m) => ({ default: m.QuestDetailPage }))
);
const MoodRoutesPage = lazy(() =>
  import("./pages/MoodRoutesPage").then((m) => ({ default: m.MoodRoutesPage }))
);
const PassportPage = lazy(() =>
  import("./pages/PassportPage").then((m) => ({ default: m.PassportPage }))
);
const PhotosPage = lazy(() => import("./pages/PhotosPage").then((m) => ({ default: m.PhotosPage })));
const HiddenPage = lazy(() => import("./pages/HiddenPage").then((m) => ({ default: m.HiddenPage })));
const QrPage = lazy(() => import("./pages/QrPage").then((m) => ({ default: m.QrPage })));
const ReplayPage = lazy(() => import("./pages/ReplayPage").then((m) => ({ default: m.ReplayPage })));
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const FriendsPage = lazy(() =>
  import("./pages/FriendsPage").then((m) => ({ default: m.FriendsPage }))
);
const FestivalsPage = lazy(() =>
  import("./pages/FestivalsPage").then((m) => ({ default: m.FestivalsPage }))
);

const PageLoader: React.FC = () => (
  <div className="py-20 flex flex-col items-center justify-center gap-3 text-xs font-semibold text-[var(--qt-ink-2)]">
    <span className="inline-flex items-center justify-center w-8 h-8 text-2xl leading-none animate-spin">
      🧭
    </span>
    <span>Loading trail…</span>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/quests" element={<QuestsPage />} />
                <Route path="/quest/:id" element={<QuestDetailPage />} />
                <Route path="/moods" element={<MoodRoutesPage />} />
                <Route path="/passport" element={<PassportPage />} />
                <Route path="/photos" element={<PhotosPage />} />
                <Route path="/hidden" element={<HiddenPage />} />
                <Route path="/qr" element={<QrPage />} />
                <Route path="/replay" element={<ReplayPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/friends" element={<FriendsPage />} />
                <Route path="/festivals" element={<FestivalsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </GameProvider>
    </ErrorBoundary>
  );
}
