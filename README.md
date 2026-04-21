# FitForge — Personal Fitness OS

> AI-powered fitness app that generates a fully personalised diet plan, workout split, and live AI coaching — all from a 3-minute onboarding flow.

---

## What It Does

FitForge takes your stats (age, weight, height, body fat, goal) and instantly builds:

- **Calorie & macro targets** — calculated using the Mifflin-St Jeor BMR formula with activity multipliers
- **Meal plan** — 3 full meals + snacks with exact gram quantities, tailored to your diet style (all proteins, chicken-only, vegetarian, or vegan)
- **Workout split** — 3, 4, or 5-day programme generated based on your training days and experience level
- **AI coach** — a chat interface powered by Claude (claude-sonnet-4-20250514) with full context of your profile and macros baked into every message

---

## Tech Stack

| Layer          | Choice                                                 |
| -------------- | ------------------------------------------------------ |
| Frontend       | Vanilla HTML, CSS, JavaScript (no framework)           |
| AI             | Anthropic Claude API (`claude-sonnet-4-20250514`)      |
| Fonts          | Bebas Neue (display) + DM Sans (body) + DM Mono (data) |
| Hosting        | Netlify (static + serverless functions)                |
| Source control | GitHub                                                 |

No build step. No bundler. No dependencies. Just three files.

---

## File Structure

```
fitforge/
├── index.html          # App structure & all screens
├── style.css           # Design system, animations, responsive layout
├── script.js           # Onboarding logic, macro engine, plan generator, chat
└── netlify/
    └── functions/
        └── chat.js     # Serverless proxy — keeps API key off the client
```

---

## How the Macro Engine Works

```
BMR  →  Mifflin-St Jeor (adjusts for gender)
TDEE →  BMR × activity multiplier (1.375 / 1.475 / 1.55)
Goal →  +400 kcal (bulk) / -400 kcal (cut) / +50 (recomp)

Protein = lean body mass × 2.2 g/kg
Fats    = 25% of TDEE ÷ 9
Carbs   = remaining calories ÷ 4
```

All calculations happen client-side in `calcMacros()` — no server round-trip needed.

---

## AI Coach Architecture

The AI coach passes the user's full profile as a system-level context message on every request:

```
Name, gender, age, weight, height, body fat %
Goal, diet type, allergies
Training days/week, experience level
Daily macros: kcal / protein / carbs / fats
```

This means every response is genuinely personalised — the model knows exactly who it's talking to.

To protect the API key, requests are routed through a Netlify serverless function (`/netlify/functions/chat.js`). The key is stored as an environment variable and never exposed in the frontend bundle.

---

## Running Locally

```bash
# Clone the repo
git clone https://github.com/yourusername/fitforge.git
cd fitforge

# That's it — open index.html in a browser
# (For the AI chat to work, you'll need a local proxy or CORS-enabled key)
```

For the full experience with AI chat working locally, use the [Netlify CLI](https://docs.netlify.com/cli/get-started/):

```bash
npm install -g netlify-cli
netlify dev
```

Then set your key:

```bash
# In a .env file (never commit this):
ANTHROPIC_API_KEY=sk-ant-...
```

---

## Deploying to Netlify

1. Push to GitHub
2. Connect repo in Netlify → Add new site → Import from Git
3. Add environment variable: `ANTHROPIC_API_KEY`
4. Deploy — live in ~30 seconds at `yoursite.netlify.app`

---

## Key Design Decisions

**Single-file origin** — the app started as one `index.html` file (common for rapid prototyping), then refactored into `index.html` + `style.css` + `script.js` for maintainability.

**No framework** — vanilla JS keeps the bundle size at zero and load time near-instant. The app is simple enough that React/Vue would add complexity without benefit.

**Serverless proxy** — direct browser-to-Anthropic calls would expose the API key in network requests. The Netlify function acts as a one-line proxy, adding the key server-side.

**Personalised prompts, not generic ones** — most AI chat apps send a generic system prompt. FitForge injects the user's exact stats and macro targets so the AI coach always gives relevant, specific advice.

---

## Screenshots
welcome page
<img width="1440" height="806" alt="Screenshot 2026-04-21 at 10 05 23 AM" src="https://github.com/user-attachments/assets/941a0bcf-bcee-4d52-a9ad-0a8482eda97a" />

user prefrences
<img width="1440" height="806" alt="Screenshot 2026-04-21 at 10 06 35 AM" src="https://github.com/user-attachments/assets/2704ac46-f766-4f99-bd93-acd14a3b202f" />

overview
<img width="1440" height="806" alt="Screenshot 2026-04-21 at 10 07 08 AM" src="https://github.com/user-attachments/assets/93aafc62-828d-4b49-a39d-a8460b88407d" />


---

## Built by

Your name here — built as a portfolio project demonstrating full-stack thinking: UI/UX design, client-side logic, API integration, and secure deployment.
