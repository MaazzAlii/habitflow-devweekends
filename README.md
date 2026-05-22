# 🔥 HabitFlow — AI-Powered Productivity Ecosystem

> **A modular MERN productivity application featuring weekly habit tracking, analytics dashboards, deep work tracking, and AI-powered productivity insights.**
> 
> *HabitFlow began as a weekly habit tracker assessment project and was later expanded into a broader AI-powered productivity platform focused on behavioral consistency, deep work tracking, and personalized productivity insights.*

![HabitFlow Dashboard Mockup](https://placehold.co/1200x630/0f172a/6366f1?text=HabitFlow+AI+Productivity+Ecosystem)

---

## 🚀 Project Overview

HabitFlow is a personal productivity platform designed to help users build consistent habits, track daily activities, and manage focus. Built on a modular MERN architecture (React + Vite + Express + MongoDB Atlas), it provides a single dashboard to track standard habits alongside other productivity indicators like focused work blocks, exercise sessions, and daily spiritual commitments (Namaz).

A core feature is the **AI Productivity Coach**, powered by **Mistral AI** (`mistral-small-latest`). The application aggregates the user's weekly metrics—such as habit completions, Pomodoro-style deep work sessions, Namaz logs, and exercise progress—and passes them to a custom prompt pipeline. The coach then returns a structured JSON payload containing a weekly activity summary, identified strengths and weaknesses, actionable lifestyle recommendations, and a composite AI Score to help users analyze and improve their consistency.

---

## ✨ Features

- **📅 Weekly Habit Grid** — An interactive 7-day habit logging interface built with responsive CSS. Supports custom habit categories, descriptions, and color choices.
- **🤖 AI Productivity Coach** — A dedicated coaching panel that triggers a Mistral AI pipeline to analyze the past 7 days of user activity. It processes responses through a robust JSON parse-and-repair script to ensure clean dashboard rendering.
- **⏱️ Deep Work Timer** — A Pomodoro-style timer that helps users track focused work blocks. It allows users to link timers directly to tasks on their Todo list, logging focus sessions and rewarding users with gamified profile XP.
- **🕋 Namaz Tracker** — A routine tracker capturing daily prayer consistency (Fajr, Zuhr, Asr, Maghrib, Isha) with visual completion analytics and progress gauges.
- **💪 Exercise & Health Log** — A simple physical wellness tracker that logs workouts, active duration, and daily weight measurements over time.
- **📊 Analytics Dashboard** — Detailed data visualizations powered by Recharts, showing completion trends, weekday habit distributions, and leaderboards.
- **🎮 Gamification & Badges** — A level-up system tracking user progression, XP history gains, and milestone badges to encourage consistency.
- **🔐 JWT Authentication** — Secure local authentication using stateless JSON Web Tokens stored in `sessionStorage` with automated Axios request interceptors.
- **📱 Responsive Dark UI** — A modern, glassmorphism-based dark theme optimized for both desktop and mobile viewports.

---

## 🛠 Tech Stack

| Layer | Technology | Key Implementation Role |
| :--- | :--- | :--- |
| **Frontend** | React SPA, JavaScript, Vite | A lightweight, fast client build pipeline utilizing hot module replacement (HMR) and optimized bundling. |
| **Styling** | Custom Responsive CSS & Tailwind CSS | Styled with clean dark HSL tokens, responsive CSS grids (`auto-fit`/`minmax`), and custom glassmorphism. |
| **Backend** | Node.js, Express.js | Modular RESTful API routing, JWT token verification middleware, and centralized error-handling pipelines. |
| **Database** | MongoDB Atlas, Mongoose ODM | Cloud-hosted document database utilizing flexible schemas, relational indexing, and cached analytics collections. |
| **AI Engine** | Mistral AI API (`mistral-small-latest`) | Generates structured text insights using targeted system directives and a custom JSON parse-and-repair backend helper. |
| **State & Auth** | React Context & Hooks, Axios | Modular state scoping (`AuthContext`, `TimerContext`, `NotificationsContext`) and stateless JWT auth. |
| **Charts & Icons** | Recharts, Lucide React | SVG-based responsive data visualization charts and clean vector icons. |

---

## 📂 Project Structure

HabitFlow is structured as a coordinated monorepo containing a decoupled client application and an Express backend server:

```
habitflow/
├── api/                       # Express Backend Server
│   ├── controllers/           # Business logic controllers (request/response orchestration)
│   │   ├── aiController.js    # Invokes Mistral AI API for user coaching
│   │   ├── analyticsController.js # Aggregates database logs into Recharts formats
│   │   ├── authController.js  # JWT sign-in, sign-up, and password hashing
│   │   ├── exerciseController.js
│   │   ├── habitController.js
│   │   ├── namazController.js
│   │   ├── todoController.js
│   │   └── workController.js
│   ├── middleware/            # Global Express middlewares
│   │   ├── auth.js            # Decodes JWT payload and injects it into requests
│   │   └── errorHandler.js    # Standardizes JSON error outputs
│   ├── models/                # Mongoose (MongoDB) database schemas
│   │   ├── User.js            # User credentials, level, and cumulative XP
│   │   ├── CustomHabit.js     # Habit configurations (name, description, color, category)
│   │   ├── HabitLog.js        # Date-based completions for habits
│   │   ├── NamazLog.js        # Five prayers check-in statuses per day
│   │   ├── WorkSession.js     # Deep work durations linked to Todo tasks
│   │   ├── ExerciseLog.js     # Fitness durations and weight logs
│   │   ├── TodoTask.js        # Tasks in TodoLists associated with work sessions
│   │   └── AiInsight.js       # Cached Mistral AI coaching insights
│   ├── routes/                # REST endpoints routing
│   ├── services/              # Core backend services
│   │   ├── aiService.js       # Mistral API execution, prompts, and JSON repair helper
│   │   └── gamification.js    # Progression algorithms, badge verification, and XP calculations
│   ├── utils/
│   │   └── db.js              # Mongoose MongoDB Atlas connection bootstrap
│   ├── server.js              # Main Express entrypoint (middleware chain, static asset hosting)
│   └── package.json
├── src/                       # React Frontend SPA (Vite)
│   ├── components/            # UI components categorized by feature modules
│   │   ├── aiCoach/           # Coach widgets & insights cards
│   │   ├── analytics/         # Recharts graph wraps
│   │   ├── common/            # Sidebar, Navbar, and layout containers
│   │   ├── dashboard/         # Weekly habit grids and active trackers
│   │   └── ...
│   ├── context/               # Native React Context providers (Global state logic)
│   │   ├── AuthContext.jsx    # Manages user authentication, sessionStorage, and state seeding
│   │   ├── NotificationsContext.jsx
│   │   └── TimerContext.jsx   # Keeps Pomodoro timer state active across route transitions
│   ├── pages/                 # Full-viewport views mapped to React Router
│   │   ├── AICoach.jsx        # AI insights trigger page
│   │   ├── Analytics.jsx      # Recharts visualizations
│   │   ├── Dashboard.jsx      # Weekly habit grids
│   │   ├── WorkTimer.jsx      # Pomodoro deep-work page
│   │   └── ...
│   ├── services/              # HTTP Client layers
│   │   └── api.js             # Base Axios instance with JWT interceptor Injection
│   ├── utils/                 # General utility scripts
│   ├── App.jsx                # Layout definitions and React Router client maps
│   ├── index.css              # Custom global CSS configurations and tailwind directives
│   └── main.jsx               # Client mount point
├── index.html                 # Main single page application DOM target
├── vite.config.js             # Vite compilation and proxy configs
└── package.json               # Orchestrates build commands for frontend and backend monorepo
```

---

## 🗄 Database Schema Design

HabitFlow leverages MongoDB Atlas's document model via Mongoose, enabling flexible schemas and clean relations.

```
                  ┌──────────────┐
                  │     User     │◄──────────────────┐
                  └──────┬───────┘                   │
                         │ (1:N)                     │
     ┌───────────┬───────┴──────────┬───────────┐    │ (1:N)
     ▼           ▼                  ▼           ▼    │
┌──────────┐┌──────────┐      ┌──────────┐┌──────────┐
│CustomHabt││ NamazLog │      │WorkSessn ││ExercisLog│
└────┬─────┘└──────────┘      └────┬─────┘└──────────┘
     │ (1:N)                       │ (N:1)
     ▼                             ▼
┌──────────┐                  ┌──────────┐
│ HabitLog │                  │ TodoTask │
└──────────┘                  └──────────┘
```

- **User**: Stores user profile info, credentials (hashed), Dob/Weight settings, current level, XP points, and milestone metadata.
- **CustomHabit**: Linked to users. Defines name, description, category, card color, and custom tags.
- **HabitLog**: Captures individual checked dates for a `CustomHabit`. Uses a unique composite index of `[habitId, date]` to prevent duplicates.
- **NamazLog**: Tracks boolean values for five daily prayers (`fajr`, `zuhr`, `asr`, `maghrib`, `isha`) mapped to specific calendar days.
- **WorkSession**: Focus metrics storage recording start/end dates, total minutes logged, and associations to a targeted `TodoTask`.
- **ExerciseLog**: Captures fitness achievements, logged durations, and daily weight measurements.
- **TodoTask**: Represents tasks inside a user's todo lists that can be processed inside Deep Work timer cycles.
- **AiInsight**: Caches generated Mistral AI outputs per user, mapping the generated data schemas and timestamp details.

---

## 🤖 AI Integration (Mistral AI)

HabitFlow integrates the **Mistral AI Developer API** (`mistral-small-latest`) to power the **AI Productivity Coach** dashboard.

### Data Aggregation
Before making an API call, the backend aggregates the user's activity logs for the last 7 days:
- Completed tasks vs. cumulative tasks created.
- Total active exercise logs and workout duration (minutes).
- Deep work sessions and cumulative minutes focused.
- Mapped prayer percentage (Namaz consistency out of 35 total opportunities).

### Prompt Engineering
These metrics are serialized and sent to Mistral AI via structured prompts:
1. **System Prompt**: Sets the persona ("AI productivity coach"), defines the required output JSON structure, and instructs the model to return *only* valid JSON without conversational introductions or markdown fences.
2. **User Prompt**: Supplies the gathered 7-day performance data and requests actionable recommendations, strengths, weaknesses, and a consistency-based AI Score (0-100).

### JSON Parse-and-Repair Pipeline
Because linguistic LLMs can occasionally return markdown wrappers (` ```json `), trailing commas, or unexpected preambles, `aiService.js` routes all API responses through a specialized repair engine:
- Removes markdown wrappers using regex brace extraction.
- Strips trailing commas inside nested brackets/braces (`replace(/,\s*([\]}])/g, '$1')`).
- Evaluates and maps the parsed object keys (`summary`, `strengths`, `weaknesses`, `recommendations`, `motivation`, `aiScore`) with static structure fallbacks if keys are missing or parse errors occur.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- A running cloud cluster on **MongoDB Atlas**
- A registered **Mistral AI** Developer account

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/habitflow.git
cd habitflow
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_key_here
RUN_LOCAL=false
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.xxxx.mongodb.net/habitflow
MISTRAL_API_KEY=your_mistral_api_key_here
```

### 3. Install Dependencies
Run the install command in the project root. This installs root dependencies, Vite packages, and automatically triggers backend node installations in the `/api` directory:
```bash
npm install
```

### 4. Run the Development Servers
Start both the React Vite frontend server and Nodemon Express backend server concurrently:
```bash
npm run dev
```
- **Frontend** SPA will spin up at [http://localhost:5173](http://localhost:5173)
- **Backend** REST API will start listening at [http://localhost:5000](http://localhost:5000) (with client API calls routed to port 5000/5001 automatically)

---

## 🚢 Production Deployment

HabitFlow is structured to deploy smoothly as a single-service monorepo on **Render** (or Vercel + Render).

In production mode, the Express backend serves the compiled React assets statically:
1. Running `npm run build` compiles the React project using Vite, outputting bundle files in `/dist`.
2. Express serves these static assets from `/dist` inside `server.js` using `express.static()`.
3. Standard client-side routing falls back to `/dist/index.html` via wildcard catch-alls, keeping the deployment clean and single-origin.

### Steps for deploying on Render:
1. Create a new **Web Service** linked to your GitHub repository.
2. Select environment **Node**.
3. Set the **Build Command** to: `npm run build` (This installs, compiles Vite frontend assets, and installs api packages).
4. Set the **Start Command** to: `npm start` (This launches the Express server in `/api`).
5. Configure your production environment variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `MISTRAL_API_KEY`, `FRONTEND_URL`).
6. Click **Deploy**.

---

## 👤 Author

**Maaz Ali** — Computer Science Student, NUML Pakistan  
*AI Engineering Roadmap | Building in public 🚀*

---

## 📄 License

This project is licensed under the MIT License - feel free to use it for your own academic or portfolio work.
