# VISTA — QuestTrail

> Explore India's cities. Discover hidden places. Complete quests. Experience culture through exploration and play.

VISTA (QuestTrail) is an interactive, gamified cultural tourism platform designed to make exploring Indian cities more engaging. It combines location-based discovery, city guides, quests, quizzes, and progression mechanics to turn everyday exploration into an adventure.

Instead of simply browsing destinations, users can discover places, complete challenges, earn XP, and track their exploration progress.

---

## ✨ Features

### 🗺️ Explore Indian Cities
- Explore a collection of Indian cities.
- Discover curated places and points of interest.
- Browse city-specific attractions and cultural destinations.
- Find places through the application's discovery and search experience.

### 📍 Location-Based Exploration
- GPS-based location support.
- Distance calculations for nearby places.
- Location-aware exploration and quest interactions.
- City and place discovery with support for location-based progression.

### 🎯 Quests & Challenges
- Complete quests associated with different places.
- Explore quest steps and challenges.
- Unlock progression through exploration.
- Track quest completion and rewards.

### 🧠 Interactive Quizzes
- Take quiz challenges related to exploration.
- Test your knowledge through interactive questions.
- Earn progression rewards through challenges.

### 🏆 Gamification & Progression
- Earn XP through activities.
- Track exploration progress.
- Unlock badges and achievements.
- Monitor completed quests and challenges.
- Prevent repeated XP farming through progression validation.

### 🎨 Interactive Experience
- Responsive user interface.
- Dynamic visual elements and animations.
- Interactive maps and place-related visuals.
- Audio and visual feedback for selected interactions.
- City-specific themes and visual patterns.

### 💾 Local Progress Storage
- Save user progress using browser local storage.
- Preserve supported progression data between visits.
- Store selected user-generated content locally.
- Handle local storage limitations and data safety.

---

## 🏙️ Project Data

The current application includes:

| Data | Count |
|---|---:|
| Indian cities | 11 |
| Unique places | 87 |
| Quests | 26 |
| Quiz challenges | 53 |
| Theme patterns | 32 |

These counts represent the data verified during the project audit.

---

## 🛠️ Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Lucide React

### Libraries & Tools
- Canvas Confetti
- HTML5
- CSS3
- JavaScript / TypeScript

### Development & Deployment
- Node.js
- npm
- Git
- GitHub
- Vercel
- VS Code

---

## 🚀 Getting Started

### Prerequisites

Make sure you have:

- Node.js 20 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Darpan0710/VISTA.git
```

### 2. Navigate to the project directory

```bash
cd VISTA
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 5. Build for production

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the TypeScript check |
| `npm run clean` | Remove the generated build directory |

---

## ☁️ Deployment

VISTA is configured for deployment on **Vercel**.

### Deployment Configuration

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Production Branch | `main` |

The repository includes a `vercel.json` configuration for SPA routing, allowing application routes to work correctly when opened directly or refreshed.

### Deployment Workflow

```text
Local Development
       ↓
Git & GitHub
       ↓
VISTA Repository
       ↓
Vercel Build
       ↓
Production Deployment
```

---

## 🧪 Project Verification

The project has undergone a technical audit covering:

- Dependency installation and package consistency.
- TypeScript validation.
- Production build verification.
- City, place, quest, and quiz data consistency.
- Quest progression and XP validation.
- GPS-related logic and distance calculations.
- Local storage safety and persistence handling.
- Route-level code splitting.

**Verification status:** Dependency installation, TypeScript checks, and production builds passed during the audit.

Browser-based visual and responsive testing was not fully completed, so those aspects should not be considered independently verified.

---

## ⚙️ Current Implementation Notes

VISTA currently operates as a frontend application.

- User progression and supported application data are stored locally in the browser.
- There is currently no connected backend, authentication system, or cloud database.
- Progress is not synchronized between different devices or users.
- Squad, QR, and demo leaderboard experiences should be treated as frontend demonstrations rather than server-backed multi-user functionality.

These limitations describe the current implementation and may change as the project evolves.

---

## 🎯 Project Objective

The objective of VISTA is to combine cultural tourism with gamification and interactive technology.

The project explores how digital experiences can encourage people to:

- Discover new destinations.
- Learn about places and local culture.
- Explore cities beyond popular tourist attractions.
- Participate in location-based challenges.
- Make exploration more interactive and rewarding.

---

## 👨‍💻 Developers

**Darpan H. Jhaveri & Preksha Gajjar**

Computer Science & Engineering  
Indus University

GitHub:
- [Darpan H. Jhaveri](https://github.com/Darpan0710)
- [Preksha Gajjar](https://github.com/Preksha0716)

---

<p align="center">
  Built with ❤️ by Darpan H. Jhaveri & Preksha Gajjar
</p>
