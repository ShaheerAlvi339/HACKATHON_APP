# HeatClean Karachi

Community garbage reporting, AI-powered waste analysis, cleanup jobs, and heat safety map for Karachi.

**Live App:** https://heatclean-karachi-khi.ai.studio/

## Features
- **Interactive Karachi Map** — Explore garbage reports and heat safety hotspots across Karachi.
- **Report Garbage with AI Analysis** — Upload a photo and analyze waste server-side using the Gemini API (`@google/genai`) to classify waste type, recyclables, urgency score (1–5), and recommended cleanup tools.
- **Cleanup Jobs** — View community cleanup tasks sorted by urgency.
- **Heat Safety** — Monitor heat safety information and local guidance.
- **Responsive UI** — Built for both desktop and mobile screens with local browser persistence.

## Tech Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite 8, Lucide React
- **Backend:** Node.js, Express 4, TypeScript (`server.ts`)
- **AI:** Google Gemini API (`@google/genai`)
- **Deployment:** Google Cloud Run (via Google AI Studio)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and add your Gemini API key:
   ```bash
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```
   *(Type-check with `npm run lint`.)*

## Project Structure
- `src/components/` — UI screens and shared components (`KarachiMapCanvas.tsx`, `ReportGarbageView.tsx`, `CleanupJobsView.tsx`, `HeatSafetyView.tsx`, `BottomNav.tsx`, `ResilientImage.tsx`)
- `src/data/` — Seed data for Karachi locations and reports (`seedData.ts`)
- `design/` — Original HTML design artifacts exported from Stitch
- `server.ts` — Express server handling server-side Gemini API requests
