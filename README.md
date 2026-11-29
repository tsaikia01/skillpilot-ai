# SkillPilot AI — Personal AI Career Mentor & Learning Roadmap Platform

> **Unstop Hackathon Submission** · An intelligent career development platform helping students and beginners discover suitable career paths, assess their skills, identify priority skill gaps, and follow a personalized 12-week AI learning roadmap.

---

## Live Demo Video (Mandatory)

> **Before submitting on Unstop:** Record a 60–90 second screen recording of the running app (`http://localhost:3001`) showing the workflow below, then drag-and-drop the `.mp4` / `.mov` file directly into this section in GitHub's README editor (GitHub automatically converts dropped video files into an embedded playable `<video>`).

<!-- Replace the placeholder block below with your uploaded GitHub video URL -->
**Demo Video:** _Upload your `.mp4` screen recording here via GitHub README editor before submitting._

### Suggested 60-Second Recording Walkthrough
1. **Landing & Guided Onboarding (`0:00–0:15`)**: Show the landing page and complete the 3-step onboarding (education level, availability, interests, existing skills, and career goals).
2. **Dashboard & AI Career Exploration (`0:15–0:25`)**: Show the personalized dashboard, then open **Explore Careers** and click **"AI Recommend Careers"**.
3. **Interactive Skill Assessment (`0:25–0:35`)**: Complete a **Skill Assessment** quiz and show the Beginner / Intermediate / Advanced Recharts breakdown.
4. **AI Skill Gap Analysis (`0:35–0:45`)**: Show **Skill Gap Analysis** chart and click **"Explain Why Each Skill Matters (AI)"**.
5. **12-Week Roadmap, Projects & AI Mentor (`0:45–1:05`)**: Generate the personalized 12-week roadmap in **My Roadmap**, mark a milestone completed (showing dashboard progress update), inspect linked **Projects**, and ask a question in **AI Career Mentor**.

---

## Problem & Solution Overview

### The Problem
Students and early-career learners often face fragmented advice: they don't know which tech roles fit their interests, how their current abilities compare to industry expectations, which missing skills matter first, or how to turn learning into portfolio projects.

### Our Solution — SkillPilot AI
**SkillPilot AI** acts as an interactive personal AI career mentor in one unified workspace:
1. **Guided User Onboarding**: Captures education level, weekly learning availability, multi-select career interests, existing skills, and career goals.
2. **AI Career Exploration**: Recommends and ranks careers across **AI/ML, Software Development, Data Science, Design, Cybersecurity, Robotics, and Business** with fit scores, required skills, opportunities, and beginner starting points.
3. **Interactive Skill Assessment**: Track-specific multiple-choice diagnostics that score answers, categorize skills into **Beginner**, **Intermediate**, and **Advanced**, and visualize proficiency via charts.
4. **AI Skill Gap Analysis**: Compares verified skills against target career benchmarks, prioritizes what to learn first, and explains why each missing skill matters.
5. **Personalized 12-Week AI Learning Roadmap**: Generates weekly and monthly milestones tailored to the user's gaps and weekly hours—complete with learning topics, curated resources, exercises, mini-projects, and live completion tracking.
6. **Linked Project Recommendations**: Recommends Beginner, Intermediate, and Advanced hands-on projects mapped directly to roadmap weeks.
7. **AI Career Mentor & Command Center Dashboard**: Context-aware chat mentor plus real-time readiness radar, milestone velocity charts, and progress metrics.

---

## Technologies Used

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Data Visualizations**: Recharts (`RadarChart`, `AreaChart`, `BarChart`, `PieChart`)
- **Icons**: Lucide React
- **Backend / API Proxy**: Node.js, Express, `dotenv`, `cors`
- **State Persistence**: Browser `localStorage` (`skillpilot_ai_state_v1`)

---

## AI Tools, APIs, Models & Third-Party Services Used

In accordance with hackathon transparency guidelines:
- **Google Gemini API (`@google/genai`)** — Model: `gemini-2.5-flash` (configurable via `GEMINI_MODEL` in `.env`). Used server-side for career recommendations, skill-gap explanations, personalized 12-week roadmap generation, custom project ideas, and the interactive AI Career Mentor.
- **Built-in Demo AI Fallback Mode (`server/demoAi.mjs`)** — Automatically activates when `GEMINI_API_KEY` is not set (or unreachable) so evaluators can test every AI feature immediately without needing credentials.
- **Google Fonts** (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`) — Typography loaded in `index.html`.
- **Security**: API keys are stored strictly in server-side environment variables (`.env`, excluded via `.gitignore`) and are never exposed in frontend code.

---

## Evaluation & Setup Instructions

### Option 1: Deploy to Vercel (Recommended)
This project is configured for **Vercel** out of the box (`vercel.json` + `/api` serverless functions):
1. Push this repository to **GitHub** (ensure visibility is **Public**).
2. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Vercel automatically detects **Vite**, runs `npm run build`, serves `dist/`, and deploys `/api/health` and `/api/ai/*` as serverless functions.
4. *(Optional)* In **Vercel Project Settings → Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-2.5-flash`) to enable live Google Gemini responses. Without it, the built-in fallback AI keeps all features working.

### Option 2: Run Locally
```bash
# 1. Install dependencies
npm install

# 2. (Optional) Enable Live Gemini AI
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_google_ai_studio_key

# 3. Run in development mode (Frontend :5173 + API Proxy :3001)
npm run dev

# OR build and run production server (:3001)
npm run build
npm start
```

---

## Repository Structure

```text
SkillAI/
├── api/
│   ├── _utils.js                # Shared Vercel serverless request helpers
│   ├── health.js                # GET /api/health
│   └── ai/                      # Vercel serverless AI endpoints (/api/ai/*)
├── server/
│   ├── aiHandlers.mjs           # Shared Gemini + fallback AI handlers
│   ├── index.mjs                # Local Express API server + static dist server
│   └── demoAi.mjs               # Context-aware fallback AI engine
├── src/
│   ├── components/
│   │   ├── assessment/          # Interactive Skill Assessment & Recharts breakdowns
│   │   ├── careers/             # AI Career Exploration across 7 domains
│   │   ├── dashboard/           # Command Center Dashboard & progress charts
│   │   ├── layout/              # Responsive Sidebar & Topbar navigation shell
│   │   ├── mentor/              # Context-aware AI Career Mentor chat
│   │   ├── onboarding/          # Landing page & 3-step onboarding wizard
│   │   ├── projects/            # Difficulty-tiered, roadmap-linked projects
│   │   ├── roadmap/             # 12-Week / Monthly AI Learning Roadmap
│   │   ├── settings/            # Profile editor & AI integration status
│   │   └── ui/                  # ErrorBoundary, Toast notifications & AI mode badge
│   ├── context/                 # Persistent AppContext (localStorage)
│   ├── data/                    # Career catalog, quiz bank & personalized project builder
│   ├── services/                # Frontend API client (zero secrets)
│   ├── types/                   # TypeScript interfaces
│   └── utils/                   # Match scoring, gap analysis & readiness math
├── .env.example                 # Environment variable template
├── vercel.json                  # Vercel build, security headers & SPA routing config
└── package.json
```

## License

MIT License — see [`LICENSE`](LICENSE).
