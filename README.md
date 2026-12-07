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
A web app that:
1. Takes the student's target role, days left, daily study hours and a 1 to 5 self-rating in five areas.
2. Builds a ranked gap analysis and a day-by-day plan using fixed, explainable rules (no AI involved in the plan).
3. Offers an AI practice coach (Google Gemini) that asks 5 questions in one area and reviews the student's answers.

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

**Input validation:** days must be a whole number from 1 to 90, hours a number from 0 to 16, and the role must be one of the three listed. Invalid input hides any earlier results and shows only an error message.

**AI practice coach:** the browser calls `/api/coach`, a serverless function that calls Gemini. It supports two actions: generating 5 questions for a chosen area (adapted to the role and the student's rating), and giving feedback on the answers (verdict per question, an ideal answer and a next-step tip). Unanswered questions are marked "Not answered", and feedback is not requested if nothing is answered.

## Technology stack
- Front end: HTML, CSS and vanilla JavaScript (single page, no build step)
- Back end: Vercel serverless function (`api/coach.js`, Node.js, plain `fetch`, no npm packages)
- AI: Google Gemini API
- Hosting: Vercel, auto-deployed from the `main` branch
- The API key is stored as the Vercel environment variable `GEMINI_API_KEY`. It is never in the front-end code or the repository.

## How it works
1. Choose a target role, enter days left and hours per day.
2. Rate yourself from 1 to 5 in each area.
3. Tap **Build my plan** to see the gap analysis, with the reason for each priority, and the day-by-day plan.
4. In **Practice coach**, choose an area, tap **Get 5 new questions**, type answers, then tap **Get feedback**.

## Running locally
1. Clone the repository.
2. Install the Vercel CLI (`npm i -g vercel`).
3. Create a `.env.local` file with `GEMINI_API_KEY=your_key` (this file is git-ignored).
4. Run `vercel dev` and open the local address shown.

Opening `index.html` directly shows the planner, but the AI coach needs the serverless function.

## Testing done
Checked on the deployed app:
- Days = 0, 100, empty, -5 and -2.5, and Hours = 20: only the red error shows, with no old results.
- Days = 10 with Hours = 0: low-mode warning and gap analysis only, with no day-by-day plan.
- Valid input (25 days, 2 h/day): 50 hours in total, correct gap scores, a review on every 7th day.
- Coach: questions are generated, feedback works, and "Answer at least one question first" appears when nothing is answered.

## Assumptions and limitations
- Ratings are self-reported, so the plan is only as accurate as the student's honesty.
- Role weights and task lists are fixed values chosen by the author, not learned from placement data.
- Day-by-day tasks are the same for every role. Only the weights and the time split change.
- Plans cover up to 90 days and 16 hours a day.
- Gemini can make mistakes, and its questions and feedback should be double-checked.
- Gemini free-tier limits may cause occasional errors. The app shows a retry message.
- Nothing is stored. Each visit starts fresh.
- The AI endpoint has no rate limiting, so heavy use could exhaust the free Gemini quota.
- If one Gemini model is busy or unavailable, the server tries the next model in its list, which can make a reply slower.
