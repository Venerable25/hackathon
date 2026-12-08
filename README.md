# Placement Prep Planner

**Vertical:** Campus (placement preparation and career development)

**Live app:** https://hackathon-djv7.vercel.app
**Repository:** https://github.com/Venerable25/hackathon

## Problem identified
Final-year students often have a placement drive coming up, with limited time and no clear idea what to study first. Generic checklists ignore their own strengths and weaknesses, the target role, and the days left. Students then spread their time evenly or spend it on topics they already know, fail to spot schedule shortfalls early, or drift off-plan after missing study days.

## Target audience
Engineering and degree students preparing for campus placements for Software Developer, Data Analyst or Core Engineering roles.

**Persona:** a final-year student with 25 days before a placement drive, 2 hours a day, strong in aptitude but weak in coding, who needs to know what to study each day, why it matters, whether the timeline is feasible, and where to adjust when days are missed.

## Proposed solution
A responsive desktop-first and mobile-friendly multi-screen web app (hash-routed single-page app in one self-contained `index.html`, zero frameworks, zero external CDN assets) that:
1. Collects the student's target role, days left (or optional placement drive date), daily study hours, quick scenario presets or 1-click demo persona, and 1–5 self-ratings across focused screens (`#/start` and `#/rate`) with live study-orbit and readiness-radar previews.
2. Computes a deterministic, explainable gap analysis (`#/analysis`) featuring a readiness & best-fit role comparison, 2-hour/gap-point feasibility coverage meter, automated risk detector, next-best-action recommendation, ranked priority cards, live What-If simulator, and bookmarkable share links.
3. Builds a paginated weekly day-by-day plan (`#/plan`) with an interactive whole-plan heatmap calendar, role-specific tips, per-day "Why this task today?" explanations, completion checkboxes, adaptive replanning for missed days, focus timers, `.txt`/`.ics`/Print exports, and an interactive in-browser self-test route (`#/selftest`).
4. Provides an AI practice coach (`#/coach`, `#/coach/practice`, `#/coach/feedback`) via `/api/coach` (Google Gemini) with smart priority defaults, difficulty calibration (`Auto`/`Easier`/`Harder`), optional browser voice dictation, structured verdict cards labelled **AI-generated feedback**, session practice history, and calibrated self-rating update suggestions.

## Screen flow
1. `#/start` (**Your situation**): choose target role, days left (`1–90`) or optional placement drive date (`X1`, local midnight math clamped `1–90`), hours per day (`0–16`), quick scenario presets or **Try demo persona**, and opt-in **Remember my progress on this device** (`X7`, off by default) + **Clear saved data**.
2. `#/rate` (**Rate yourself**): rate five areas (`1 = Very weak` to `5 = Strong`, default `3`), inspect the live 5-axis readiness radar, and tap **Build my plan**.
3. `#/analysis` (**Your gap analysis**): sticky desktop **At a glance** rail (compact strip on mobile), mode banner, **Copy share link** (`#/analysis?role=0&d=25&h=2&r=23333`), **Next best action**, **Readiness & best-fit role** (with 1-click **Switch to \<role\>**), **Feasibility & schedule risks**, clickable spectrum bar, priority cards, and live **What-if simulator**.
4. `#/plan` (**Day-by-day plan**): sticky rail, progress tracker (`X of N days done`) + `"I'm on Day N"` selector + **Preview replan** / **Apply replan**, interactive schedule heatmap, export toolbar (**Copy text**, **Download .txt**, **Download .ics**, **Print**), week navigation (`Week X of Y` + `←`/`→`), per-day completion toggle, role tips, **"Why this task today?"** disclosure, and 15/25/45m focus timers.
5. `#/coach` (**Practice coach**): defaults to highest-priority unpractised area, offers **Auto / Easier (-1) / Harder (+1)** difficulty selector (clamped `1–5`), session practice history, and inline **Retry** on error.
6. `#/coach/practice` (**Practice questions**): one question per screen (`Question X of 5`), progress bar, Q-jump controls, 800-character textarea + counter, optional Web Speech API **Dictate answer** button, and keyboard navigation (`←`/`→`, `Ctrl/Cmd+Enter`).
7. `#/coach/feedback` (**Coach feedback**): **AI-generated feedback** badge, filterable verdict cards, ideal answers, next-step tip, **Coach calibration check** (`>=3` answered suggests `+1`/`-1` self-rating update), and inline **Start over** confirmation.
8. `#/selftest` (**Self-tests**): runs deterministic engine assertions in-browser and displays pass/fail status.

## Approach and logic
All planning and intelligence features are deterministic, transparent, and inspectable in plain English:

**Role weights (how much each area matters for the role):**

| Area | Software Developer | Data Analyst | Core Engineering |
|---|---|---|---|
| DSA & Coding | 5 | 2 | 1 |
| Aptitude & Reasoning | 2 | 3 | 3 |
| Core Subjects | 3 | 5 | 5 |
| Communication & HR | 2 | 3 | 3 |
| Projects & Resume | 3 | 3 | 3 |

- **Gap score & allocation (preserved unchanged):** `gap = weight x (offset - rating)` (`offset = 6` in revision mode, `5` otherwise); mode order `low (<1 h/d) > revision (all >=4) > crash (<7 d) > normal`; proportional study-day allocation with mixed review every 7th day and crash mock interview on the final day (`days >= 2`). Each day stores a `"Why this task today?"` explanation naming the gap deficit and runner-up area.
- **Readiness & Role-fit:** `readiness = round(100 x sum(weight x (rating - 1)) / sum(weight x 4))`. Computed across all 3 roles so students see best-fit options (framed as a self-rating estimate, not a hiring prediction).
- **Feasibility & Coverage:** assumes `2` hours needed per positive gap point (`neededHours = 2 x sum(gap > 0)`). `coverage = min(100, round(100 x plannedHours / neededHours))` with suggested `neededHoursPerDay` rounded up to `0.5` (capped at `16`).
- **Risk flags (named thresholds):** `Time shortfall` (`coverage < 70` High, `70–89` Medium), `Uncovered area` (crash mode skipped area with `gap >= 6`, High), `Lopsided plan` (single area share `> 50%`, Medium), `Burnout risk: add breaks` (`hours > 6`, Medium), `Very short runway` (`days <= 2`, High).
- **Next best action priority:** (1) low mode -> practise top gap / raise hours; (2) today (`currentDay`) undone -> open plan; (3) highest-priority active area not yet practised -> open AI coach; (4) missed days `< currentDay` -> replan; (5) all days done -> full mock; (6) next undone day.
- **Adaptive replanning:** reruns `analyse()` on remaining days (`currentDay..totalDays`), shows before/after area shares and crash-mode shift warning (`remainingDays < 7`), and updates only on **Apply replan**.
- **Coach calibration:** if `>=3` questions are answered, `>=80%` `Correct` suggests `+1` (up to `5`) and `>=50%` `Needs work` suggests `-1` (down to `1`), flagging `"Overconfidence check"` (`rating >= 4` with `>=50%` `Needs work`) or `"You may be stronger than you think"` (`rating <= 2` with `>=80%` `Correct`). Updates apply only when the student clicks **Update my rating and rebuild plan**.
- **Share link format:** `#/analysis?role=<0-2>&d=<1-90>&h=<0-16>&r=<1-5>{5}` validated strictly via regex and `validateInput()`.
- **Opt-in persistence & Motion:** Nothing is stored by default; enabling **Remember my progress on this device** stores minimal validated state under `ppp_state_v1` in `localStorage`. Header **Motion: On/Off** respects `prefers-reduced-motion` and pauses/stops background canvas particles cleanly.

## Technology stack
- Front end: Plain HTML, CSS and vanilla JavaScript in a self-contained `index.html` (no React/Vite in output `index.html`, no external scripts, fonts, images, or build step required)
- Back end: Vercel serverless function (`api/coach.js`, Node.js, plain `fetch`, unchanged contract)
- AI: Google Gemini API via server-side `/api/coach` proxy (`GEMINI_API_KEY` stored only in server environment)
- Security headers: `vercel.json` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`)

## How it works
1. Enter your target role, days left (or drive date), and daily hours on **Your situation**, then continue to **Rate yourself** (or use **Try demo persona** to jump to **Your gap analysis**).
2. Inspect your readiness, role fit, coverage, risk flags, and priority breakdown; test changes safely in the **What-if simulator** or copy a shareable link.
3. Open **Day-by-day plan** to use the heatmap calendar, role tips, task rationale disclosures, focus timers, exports (`.txt`, `.ics`, Print), progress checkboxes, and adaptive replanning.
4. Open **Practice with AI coach**, pick an area and difficulty, answer 5 role-specific questions (typing or voice dictation), and review AI-generated feedback and rating calibration suggestions.

## Deployment instructions
### Deploy to Vercel
1. Import `Venerable25/hackathon` into Vercel (`main` branch).
2. Set `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
3. Deploy with Vercel default static/serverless handling (`index.html` + `api/coach.js`).

### Running locally on PC (all features including AI coach)
1. Clone the repository and create `.env.local` with `GEMINI_API_KEY=your_key`.
2. Run `vercel dev` or `npm install && npm run dev` on `http://localhost:3000`.
3. Offline fallback: `index.html` also works directly on `file://` for planning, analysis, calendar exports, timers, and `#/selftest` (only `/api/coach` requires a server).

## Testing done
- In-browser diagnostic suite at `#/selftest` (**Run self-tests** in footer) verifies: `validateInput` bounds, Software Developer 25d/2h all-3 regression (`10/6/6/4/4` gaps, `50` hours, `7/5/4/3/3` days, review days `7, 14, 21`), `low`/`revision`/`crash` mode rules, `readiness`, `roleFit`, `feasibility`, `riskFlags`, `replan`, `suggestRating`, `parseShareLink`, `parseFeedback`, and RFC 5545 `.ics` generation.
- End-to-end headless Chromium browser verification across desktop (`1440x900`, `1024x768`) and mobile (`390x844`) viewports confirming zero console errors, responsive desktop rail / mobile strip transitions, live simulator updates, heatmap navigation, replan preview/apply, share-link hydration, keyboard shortcuts (`?`/`Esc`), and `Motion: On/Off`.

## Assumptions and limitations
- Self-ratings are subjective; readiness and role-fit scores are transparent self-rating-based estimates, not hiring predictions.
- Feasibility assumes `2` study hours per gap point; actual learning speed varies by student background.
- Role weights, task templates, and role tips (`ROLE_TIPS`) are curated heuristics rather than company-specific scraped syllabi.
- AI Coach questions and verdicts use Google Gemini and are explicitly labelled **AI-generated**; students should double-check technical answers, and free-tier quotas or 45 s timeouts may occasionally require hitting **Retry**.
- Voice dictation (`X4`) depends on browser `SpeechRecognition` support (e.g., Chromium desktop/Android) and microphone permission.
- No progress is stored unless the user explicitly checks **Remember my progress on this device**, which stores data strictly in the local browser (`localStorage`).
