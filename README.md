# SkillPilot AI — Personal AI Career Mentor & Learning Roadmap Platform

**Demo Video:** https://drive.google.com/file/d/1m-7RQFsYQBGwJnmqeWQrJs5C4iu9G7aX/view?usp=sharing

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

**The website link: ** https://skillpilot-ai-nu.vercel.app/

---

## License

MIT License — see [`LICENSE`](LICENSE).
