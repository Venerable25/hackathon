# Placement Prep Planner

**Vertical:** Campus (placement preparation and career development)

**Live app:** https://hackathon-djv7.vercel.app
**Repository:** https://github.com/Venerable25/hackathon

## Problem identified
Final-year students often have a placement drive coming up, with limited time and no clear idea what to study first. Generic checklists ignore their own strengths and weaknesses, the target role, and the days left. Students then spread their time evenly or spend it on topics they already know.

## Target audience
Engineering and degree students preparing for campus placements for Software Developer, Data Analyst or Core Engineering roles.

**Persona:** a final-year student with 25 days before a placement drive, 2 hours a day, strong in aptitude but weak in coding, who needs to know what to study each day and why.

## Proposed solution
A mobile-first, multi-screen web app (hash-routed single-page app in a self-contained `index.html`, zero frameworks) that:
1. Collects the student's target role, days left, daily study hours, and 1–5 self-ratings across focused screens (`#/start` and `#/rate`) with live study-orbit and readiness-radar previews.
2. Builds a ranked gap analysis (`#/analysis`) and a paginated weekly day-by-day plan (`#/plan`) using fixed, explainable rules (no AI involved in the plan).
3. Offers an AI practice coach (`#/coach`, `#/coach/practice`, `#/coach/feedback`) powered by Google Gemini that asks 5 role-specific questions one at a time and returns per-question verdict cards, ideal answers, and a next-step tip.

## Screen flow
1. `#/start` (**Your situation**): choose target role, days left (1–90), and hours per day (0–16) or quick scenario presets, preview the live study orbit, and tap **Next**.
2. `#/rate` (**Rate yourself**): rate all five areas on an accessible 1–5 segmented radio group (`Very weak` to `Strong`, default `3`), inspect the live 5-axis readiness radar, and tap **Build my plan**.
3. `#/analysis` (**Your gap analysis**): view the mode banner, total-hours summary, interactive time-allocation spectrum bar, and ranked priority cards with gap-score formula and share of days/hours (or skip reason).
4. `#/plan` (**Day-by-day plan**): browse one week (7 days) at a time with **Previous week** / **Next week**, direct week-jump buttons, and a `Week X of Y` indicator (hidden in low mode). Weekly review and mock interview days are visually distinct.
5. `#/coach` (**Practice coach**): pick an area (defaults to top priority) with live difficulty context and tap **Get 5 questions**.
6. `#/coach/practice` (**Practice questions**): answer one question per screen (`Question X of 5`) with a progress bar, quick question-jump controls, 800-character textarea + counter, and **Previous** / **Next** / **Get feedback**. Answers stay in memory while moving between questions.
7. `#/coach/feedback` (**Coach feedback**): filter and inspect result cards (`Correct`, `Partly correct`, `Needs work`, `Not answered`), ideal answers, and the next-step tip, then practise another area, return to analysis, or start over.

A top stepper (`Situation`, `Ratings`, `Analysis`, `Plan`, `Coach`) tracks progress with `aria-current="step"`, allows jumping only to steps whose data exists in memory, updates `document.title`, moves focus to the screen `h1`, and redirects incomplete direct/refreshed visits to `#/start`.

## Approach and logic
The plan is built by deterministic rules, so every number on screen can be explained.

**Areas:** DSA & Coding, Aptitude & Reasoning, Core Subjects, Communication & HR, Projects & Resume.

**Role weights (how much each area matters for the role):**

| Area | Software Developer | Data Analyst | Core Engineering |
|---|---|---|---|
| DSA & Coding | 5 | 2 | 1 |
| Aptitude & Reasoning | 2 | 3 | 3 |
| Core Subjects | 3 | 5 | 5 |
| Communication & HR | 2 | 3 | 3 |
| Projects & Resume | 3 | 3 | 3 |

**Gap score** = role weight x (5 - self-rating). Areas are ranked by gap score (ties broken by weight). Study time is split in proportion to the gap scores. An area rated 5 scores 0 and is skipped.

**Mode selection (checked in this order):**
1. **Low mode:** under 1 hour a day. No day-by-day plan is shown, only a warning and the gap analysis.
2. **Revision mode:** every area rated 4 or higher. The gap formula uses (6 - rating) so strong areas still get some time, and tasks are marked "Do it under a timer".
3. **Crash mode:** fewer than 7 days left. Only the 2 biggest gaps are planned, with a mock interview on the last day if there are 2 or more days.
4. **Standard mode:** otherwise. Every 7th day is a mixed mock-test review day.

**Day allocation:** for each study day, the app picks the area furthest behind its proportional share of days, then gives the next task from that area's task list.

**Input validation:** days must be a whole number from 1 to 90, hours a number from 0 to 16, and the role must be one of the three listed. Invalid input keeps you on the screen, clears any earlier results, and shows only the red error message.

**AI practice coach:** the browser calls `/api/coach` with a 45 s `AbortController` timeout. The serverless function isolates questions and answers inside `<question>` and `<answer>` tags, ignores instructions inside them, rejects payloads over 6000 combined characters, and enforces a best-effort in-memory per-IP limit of 10 requests/minute returning HTTP 429 when exceeded. Unanswered questions are marked "Not answered", and feedback is not requested if nothing is answered.

## Technology stack
- Front end: HTML, CSS and vanilla JavaScript in a self-contained single `index.html` (hash-routed multi-screen SPA, no frameworks, no build step, no external libraries)
- Back end: Vercel serverless function (`api/coach.js`, Node.js, plain `fetch`, no npm packages)
- AI: Google Gemini API
- Security headers: `vercel.json` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`)
- Hosting: Vercel, auto-deployed from `main`
- The API key is stored as the Vercel environment variable `GEMINI_API_KEY`. It is never in the front-end code or the repository.

## How it works
1. Choose a target role, enter days left and hours per day on **Your situation**, then tap **Next**.
2. Rate yourself from 1 to 5 in each area on **Rate yourself**, then tap **Build my plan**.
3. Review **Your gap analysis**, then inspect the weekly **Day-by-day plan** or open **Practice with AI coach**.
4. Choose an area, tap **Get 5 questions**, answer one question per screen, and tap **Get feedback** to see verdict cards and ideal answers.

## Deployment instructions
1. Import this repository (`index.html`, `api/coach.js`, `README.md`, and optional `vercel.json`) into Vercel (single `main` branch).
2. Add the environment variable `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
3. Deploy with default settings (no build command or output override needed).

### Running locally
1. Clone the repository.
2. Install the Vercel CLI (`npm i -g vercel`).
3. Create a `.env.local` file with `GEMINI_API_KEY=your_key` (this file is git-ignored).
4. Run `vercel dev` and open the local address shown.

Opening `index.html` directly over HTTP shows the planner, while the AI coach needs `vercel dev` for `/api/coach`.

## Testing done
Automated and manual checks verify:
- `validateInput` rejects days `0`, `100`, `""`, `-5`, `-2.5` and hours `20` with exact error messages, clears earlier results, and accepts valid input.
- Regression check: Software Developer, 25 days, 2 h/day, all ratings 3 produces gap scores `10/6/6/4/4`, 50 total hours, `7/5/4/3/3` days (`14/10/8/6/6` h), and review days on days 7, 14, and 21.
- Low mode (10 days, 0 h) returns `mode: "low"` with an empty plan.
- Revision mode (all ratings 5) appends `"Do it under a timer."` to every study task.
- Crash mode (5 days) plans 2 focus areas and ends with `"Mock interview"`.
- Coach feedback parses `Question N / Verdict: / Feedback: / Ideal answer: / Next step:` safely with `textContent` and falls back cleanly on unstructured text.

## Assumptions and limitations
- Ratings are self-reported, so the plan is only as accurate as the student's honesty.
- Role weights and task lists are fixed values chosen by the author, not learned from placement data.
- Day-by-day tasks are the same for every role. Only the weights and the time split change.
- Plans cover up to 90 days and 16 hours a day.
- Gemini can make mistakes, and its questions and feedback should be double-checked.
- Gemini free-tier limits may cause occasional errors. The app shows a retry message.
- Nothing is stored. Each visit starts fresh.
- The AI endpoint uses a best-effort in-memory per-IP rate limit (10 requests/minute), which does not share state across separate serverless instances.
- If one Gemini model is busy or unavailable, the server tries the next model in its list within a bounded 36 s server budget, which can make a reply slower.
