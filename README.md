# duolingo-sde-assignment

This repository is a full-stack Duolingo-inspired language-learning app. A learner moves through a Spanish skill path, completes five exercise types, earns XP, keeps a UTC daily streak, loses and regenerates hearts, and sees persisted progress after refresh.

- **GitHub:** [https://github.com/Lakshay-coder001/duolingo-sde-assignment](https://github.com/Lakshay-coder001/duolingo-sde-assignment)
- **Live demo:** [https://duolingo-sde-assignment.vercel.app](https://duolingo-sde-assignment.vercel.app)

### Seeded Scope & Demo Learner

- **Demo user (no login required):** Every request opens as the pre-seeded default learner (`demo_learner` / `Demo Learner`), starting with **30 XP**, **5 hearts**, a **1-day streak**, **Greetings** completed, and **Food** unlocked. You can restore this initial state anytime via **Settings → RESET DEMO PROGRESS**.
- **One seeded language course:** **Spanish** (for English speakers), seeded with **3 units**, **7 skills**, and **17 lessons** across 5 interactive exercise types, plus **9 seeded leaderboard rivals**.

## Screenshots

Playwright captured these `1440×900` views from the running local app.

### Light Mode

| Learn                                                         | Lesson                                                          |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Learn path in Light Mode](docs/screenshots/learn-light.png) | ![Food lesson in Light Mode](docs/screenshots/lesson-light.png) |

| Leaderboard                                                          | Profile                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Leaderboard in Light Mode](docs/screenshots/leaderboard-light.png) | ![Profile in Light Mode](docs/screenshots/profile-light.png) |

### Dark Mode

Dark Mode is one of the two implemented bonus features (alongside Responsive Design). It is **OFF** by default so first load matches Duolingo Light Mode, and can be turned on from **Settings → Appearance → Dark mode**.

| Learn                                                       | Lesson                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| ![Learn path in Dark Mode](docs/screenshots/learn-dark.png) | ![Food lesson in Dark Mode](docs/screenshots/lesson-dark.png) |

| Leaderboard                                                        | Profile                                                    |
| ------------------------------------------------------------------ | ---------------------------------------------------------- |
| ![Leaderboard in Dark Mode](docs/screenshots/leaderboard-dark.png) | ![Profile in Dark Mode](docs/screenshots/profile-dark.png) |

## Features

### MUST-HAVE

- Learning path with 3 units, 7 skills, locked / available / completed states, progress rings, and crowns
- Top stats: streak, XP, hearts, and mocked gems
- Lesson player for `multiple_choice`, `translate`, `match_pairs`, `fill_blank`, and `type_answer`
- Immediate correct/incorrect feedback bar, lesson progress, heart deduction, out-of-hearts failure, quit confirmation, and lesson-complete celebration
- Server-side UTC streak, first-clear XP (`10`) vs replay XP (`5`), lazy heart regeneration every 30 minutes, mocked `Refill (+1 Heart)`, and a configurable daily XP goal (`10`–`100`, default `20`)
- Seeded leaderboard ranked by XP
- Profile stats, derived milestone cards, and a `"Full Badges System — Coming Soon"` card
- Required Coming Soon placeholders: Settings audio/notifications/account, More Languages, Speaking & Pronunciation, Super/Shop, Friends & Social

### Bonus Features Implemented (2)

- **Responsive Design:** Adapted desktop, tablet, and mobile layouts (desktop 3-column layout, tablet icon-only rail, mobile bottom nav, and sticky mobile stats/unit headers)
- **Dark Mode:** Toggleable via **Settings → Appearance → Dark mode** (`mts-duo-dark-mode` in `localStorage`), with Light Mode as the first-load default

Other bonus systems (audio/TTS, speech recognition, real Super/payments, social graph, multi-language courses, OAuth, full badge engine, timed/legendary mode) stay locked Coming Soon placeholders.

## Tech stack

| Layer          | Choice                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Frontend       | Next.js App Router, TypeScript, Tailwind CSS v4, Zustand, Framer Motion, Lucide React              |
| Backend        | Python 3.13, FastAPI, Pydantic v2, synchronous SQLAlchemy 2.x, Alembic                             |
| Database       | SQLite (`PRAGMA foreign_keys=ON`, `busy_timeout=5000`, WAL)                                        |
| Tests          | Pytest + HTTPX, Vitest + React Testing Library, Playwright                                         |
| Hosting target | Vercel (frontend) + one Railway FastAPI service (`--workers 1`) with SQLite on a persistent volume |

## Architecture

```mermaid
flowchart LR
  Browser["Browser / Next.js on Vercel"] -->|"JSON over HTTPS"| API["FastAPI on Railway<br/>1 replica, --workers 1"]
  API --> Services["Services: sessions, hearts, XP, streak, unlocks"]
  Services --> DB[("SQLite on Railway volume<br/>/data/duolingo.db")]
  API -->|"alembic upgrade head<br/>python -m seed"| DB
```

Request flow:

1. The frontend loads the path and learner stats from FastAPI.
2. Starting a lesson calls `POST /api/v1/sessions`. The backend checks unlocks, hearts, and exercise count, then returns sanitized exercises.
3. Each answer is evaluated on the server. The client never sends correctness, XP, or heart totals.
4. Completing a lesson awards XP once, updates skill progress, streak, and daily activity, then persists everything in SQLite.

## Application Workflow

Every request is resolved as the seeded default learner `demo_learner` (`User.is_default == True`) through `get_current_user`. The browser never sends XP, hearts, streak, correctness, or unlocks. Zustand holds only transient UI: `useUiStore` (path cache, skill popover, `learnerRevision`, reset dialog), `useLessonStore` (the lesson state machine and the current `request_id`), and `useToastStore` (toasts). FastAPI services write SQLite.

```mermaid
flowchart TD
  Learn["/learn"] --> User["Resolve demo_learner"]
  User --> Stats["GET /api/v1/me/stats"]
  User --> Path["GET /api/v1/courses/course_id/path"]
  Stats --> Regen["Lazy 30-minute UTC heart regen in user_stats"]
  Path --> Nodes["completed, available, or locked nodes"]
  Nodes --> Fade["useUiStore caches the path and fades it in"]
  Nodes --> Popover["Skill popover"]
  Popover --> Session["POST /api/v1/sessions"]
  Session -->|"403 locked"| Locked["Skill locked screen"]
  Session -->|"409 no hearts"| NoHearts["Cannot start"]
  Session -->|"200 start or resume"| Player["useLessonStore"]
  Player --> Answer["POST /api/v1/sessions/session_id/answers"]
  Answer -->|"correct"| Next["Advance to the next exercise"]
  Answer -->|"wrong"| Heart["Deduct 1 heart"]
  Heart -->|"hearts reach 0"| Fail["OutOfHeartsModal"]
  Fail --> Practice["POST /api/v1/hearts/practice"]
  Fail --> Back["Back to /learn"]
  Player --> Quit["POST /api/v1/sessions/session_id/abandon"]
  Next -->|"all exercises answered"| Complete["POST /api/v1/sessions/session_id/complete"]
  Complete --> Award["10 XP first clear or 5 XP replay"]
  Award --> Persist["daily_activities, streak, crowns, next-skill unlock"]
  Persist --> Bump["bumpLearnerRevision"]
  Bump --> Learn
  Bump --> Pages["/leaderboard, /profile, and /settings"]
```

### 1. App entry and learning path (`/learn`)

`/` redirects to `/learn`. The shell loads `GET /api/v1/me/stats`, which applies lazy heart regeneration: one heart every 30 UTC minutes, up to `max_hearts` (5), stored on `user_stats`. `LearningPath` loads the active Spanish course with `GET /api/v1/courses` and `GET /api/v1/courses/{course_id}/path`. The seed is 3 units, 7 skills, and 17 lessons. Each skill is `completed`, `available`, or `locked`. The available node shows a progress ring; a completed node shows a gold crown; a locked node has neither. The last successful path is kept in `useUiStore.cachedCoursePath` so a return to `/learn` can render immediately and fade in (`opacity` and a short vertical offset, skipped when reduced motion is on) while a fresh fetch replaces it. `learnerRevision` refetches stats, the path, and the daily-goal card.

### 2. Starting or resuming a lesson (`/lesson/[lessonId]`)

Clicking a node opens the skill popover from `useUiStore.openSkillId`. A locked skill only explains the unlock rule. An available skill links to `START +10 XP`; a completed skill links to `PRACTICE +5 XP`. That link opens `/lesson/[lessonId]`, and `LessonPlayer` calls `POST /api/v1/sessions`. The backend checks the same skill lock as `GET /api/v1/lessons/{lesson_id}` (`403`, `SKILL_LOCKED`), regenerates hearts, then rejects the start when `hearts <= 0` (`409`, `NO_HEARTS`) or the lesson has no exercises (`422`). A successful call returns sanitized exercises with no `correct_answer_json`. If an `in_progress` session already exists for that lesson, the same POST resumes it, including after a refresh, and `useLessonStore.hydrateSession` restores the current exercise index and prior attempts.

### 3. Interactive exercise loop, hearts, and quit

Each lesson uses the five exercise types `multiple_choice`, `translate`, `match_pairs`, `fill_blank`, and `type_answer`. `useLessonStore` moves through `loading`, `ready`, `submitting`, `feedback_correct`, `feedback_incorrect`, `completed`, `failed`, and `error`. Each step gets one `crypto.randomUUID()` `request_id`; a network retry reuses that id. `POST /api/v1/sessions/{session_id}/answers` evaluates the answer on the server, stores an `exercise_attempts` row (`UNIQUE(session_id, request_id)` and `UNIQUE(session_id, exercise_id)`), and returns `is_correct` plus `correct_answer_display`. The same `request_id` replays the stored result. A different `request_id` for an already answered exercise returns `409`. A wrong answer decrements `user_stats.hearts` by 1. At zero hearts the session becomes `failed` and `OutOfHeartsModal` offers `Refill (+1 Heart)`, which calls `POST /api/v1/hearts/practice` (`409` if hearts are already full) and restarts the lesson, or `Back to Path`, which returns to `/learn`. Quitting confirms, then `POST /api/v1/sessions/{session_id}/abandon` marks the session `abandoned`. Hearts already lost stay lost.

### 4. Lesson completion, XP, UTC streak, and unlocks

After every exercise has an attempt, Continue calls `POST /api/v1/sessions/{session_id}/complete`. The status change is an atomic `UPDATE ... WHERE status = 'in_progress'`. The first clear awards the lesson reward, `10 XP`; a later clear of the same lesson awards `5 XP`. XP is added to `user_stats.total_xp` and to that UTC day's `daily_activities.xp_earned`. The streak advances only when `last_activity_date` is the previous UTC day, stays put on the same UTC day, and resets to 1 after a gap. `user_lesson_completions` records the clear. `user_skill_progress` updates lesson counts and sets `crowns` when every lesson in the skill is complete. The next skill becomes `available` only when every active lesson in the previous skill is complete. `bumpLearnerRevision` then makes `/learn`, the stats bar, and other subscribed screens refetch.

### 5. Leaderboard, profile, and settings

`/leaderboard` reads `GET /api/v1/leaderboard` (`total_xp DESC, id ASC`) and scrolls the `is_current_user` row into view. `/profile` reads `GET /api/v1/profile` and shows derived milestone cards (First Lesson, Skill Complete, Streak Started, XP Collector, Daily Goal) plus the badges Coming Soon placeholder. `/settings` edits the daily XP goal with `PATCH /api/v1/me/goal` (`10`–`100`; outside that range is `422`) and toasts `Daily XP goal updated`. Dark mode is a local `<html class="dark">` toggle stored in `localStorage` under `mts-duo-dark-mode`; missing or invalid values stay `OFF` and nothing is written to the API. `Reset demo progress` calls `POST /api/v1/me/reset`, restores the seeded Skill 1 starting state, and bumps `learnerRevision`. Friends, status, Super, shop, audio, speaking, notifications, extra languages, and the full badge engine stay Coming Soon placeholders and do not persist.

## Folder structure

```text
duolingo-sde-assignment/
├── README.md
├── requirements.txt          # Backend runtime dependencies (mirrors backend/pyproject.toml)
├── docs/
│   └── screenshots/          # Light and Dark Mode README screenshots
├── frontend/
│   ├── src/app/              # App Router pages: /learn, /lesson, /leaderboard, /profile, /settings
│   ├── src/components/       # Shell, nav, tactile UI
│   ├── src/features/         # Path, lesson, profile, leaderboard, settings
│   ├── src/lib/              # API clients and parsers
│   ├── src/store/            # Zustand transient UI state
│   ├── tests/                # Vitest + Playwright
│   └── .env.example
└── backend/
    ├── app/                  # FastAPI routers, services, models, schemas
    ├── alembic/              # SQLite migrations
    ├── seed/                 # Idempotent Spanish catalog seed
    ├── tests/
    ├── Dockerfile
    ├── railway.toml
    ├── start.sh
    ├── pyproject.toml
    └── .env.example
```

## Local setup

Use Python 3.13 for the backend. Node 20+ is enough for the frontend; this repo was verified with Node 24.

Clone the repository and move into the project root:

```bash
git clone https://github.com/Lakshay-coder001/duolingo-sde-assignment.git
cd duolingo-sde-assignment
```

### Windows PowerShell

Backend (or run `pip install -r ..\requirements.txt` inside `backend` for runtime-only dependencies without `pytest`/`ruff`):

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
Copy-Item .env.example .env
alembic upgrade head
python -m seed
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
```

Frontend (second terminal):

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `/` redirects to `/learn`. The API health check is [http://localhost:8000/health](http://localhost:8000/health).

### bash (macOS / Linux / Git Bash)

Backend:

```bash
cd backend
python3.13 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
alembic upgrade head
python -m seed
uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
```

Frontend:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Environment variables

Use the `.env.example` files as templates when setting up locally. Real `.env` and `.env.local` files are gitignored so environment-specific settings and secrets are never committed to GitHub.

### Backend (`backend/.env`)

| Variable       | Local example                  | Production notes                                                                                                                                                      |
| -------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL` | `sqlite:///./data/duolingo.db` | Railway volume: **`sqlite:////data/duolingo.db`** (four slashes). Three slashes would point at a relative path inside the container, which is not the mounted volume. |
| `CORS_ORIGINS` | `http://localhost:3000`        | Comma-separated browser origins, including the Vercel production URL.                                                                                                 |
| `APP_TIMEZONE` | `UTC`                          | Streak and activity dates use UTC calendar days.                                                                                                                      |

### Frontend (`frontend/.env.local`)

| Variable                   | Local example           | Production notes                                     |
| -------------------------- | ----------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | Public Railway HTTPS origin, with no trailing slash. |

## Database schema

```mermaid
erDiagram
  users ||--|| user_stats : has
  courses ||--o{ units : contains
  units ||--o{ skills : contains
  skills ||--o| skills : required_previous_skill_id
  skills ||--o{ lessons : contains
  lessons ||--o{ exercises : contains
  users ||--o{ lesson_sessions : starts
  lessons ||--o{ lesson_sessions : attempted_in
  lesson_sessions ||--o{ exercise_attempts : records
  exercises ||--o{ exercise_attempts : answered_in
  users ||--o{ user_lesson_completions : completes
  lessons ||--o{ user_lesson_completions : completed_by
  users ||--o{ user_skill_progress : tracks
  skills ||--o{ user_skill_progress : tracked_for
  users ||--o{ daily_activities : earns

  users {
    int id PK
    string username UK
    string display_name
    string avatar_color
    boolean is_default
    datetime created_at
    boolean is_active
  }

  user_stats {
    int id PK
    int user_id FK,UK
    int total_xp
    int current_streak
    int longest_streak
    int hearts
    int max_hearts
    int gems
    int daily_xp_goal
    datetime last_heart_regeneration_at
    date last_activity_date
  }

  courses {
    int id PK
    string code UK
    string title
    string description
    string source_language
    string target_language
    boolean is_active
  }

  units {
    int id PK
    int course_id FK
    string code UK
    string title
    string description
    string theme_color
    int order_index
  }

  skills {
    int id PK
    int unit_id FK
    string code UK
    string title
    string description
    string icon_key
    int order_index
    int required_previous_skill_id FK
  }

  lessons {
    int id PK
    int skill_id FK
    string code UK
    string title
    int order_index
    int xp_reward
    boolean is_active
  }

  exercises {
    int id PK
    int lesson_id FK
    string code UK
    string exercise_type
    string prompt
    string instruction
    string explanation
    json correct_answer_json
    json options_json
    json content_json
    int order_index
  }

  lesson_sessions {
    int id PK
    int user_id FK
    int lesson_id FK
    string status
    int current_exercise_index
    int correct_count
    int mistakes_count
    int xp_awarded
    datetime started_at
    datetime completed_at
  }

  exercise_attempts {
    int id PK
    int session_id FK
    int exercise_id FK
    string request_id
    json submitted_answer_json
    boolean is_correct
    datetime answered_at
  }

  user_lesson_completions {
    int id PK
    int user_id FK
    int lesson_id FK
    datetime first_completed_at
    int completions_count
  }

  user_skill_progress {
    int id PK
    int user_id FK
    int skill_id FK
    int completed_lessons
    int total_lessons
    int crowns
    boolean is_completed
    datetime updated_at
  }

  daily_activities {
    int id PK
    int user_id FK
    date activity_date
    int xp_earned
  }
```

SQLite tables, integer primary keys, and named foreign keys. Composite unique keys: `exercise_attempts(session_id, request_id)`, `exercise_attempts(session_id, exercise_id)`, `user_lesson_completions(user_id, lesson_id)`, `user_skill_progress(user_id, skill_id)`, and `daily_activities(user_id, activity_date)`.

| Table                     | Purpose & Design Notes                                                                                                       | Key relationships                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `users`                   | Stores learner accounts (seeded demo learner `is_default = true` plus 9 seeded leaderboard rivals).                           | 1:1 `user_stats`                                                  |
| `user_stats`              | Authoritative server-owned counters: `total_xp`, `current_streak`, `longest_streak`, `hearts`, `gems`, `daily_xp_goal`, and `last_heart_regeneration_at` for lazy 30-min regen. | `user_id` → `users.id`                                            |
| `courses`                 | Top-level language course metadata (`spanish-basics`) keyed by stable `code` slugs for idempotent seeding.                   | 1:N `units`                                                       |
| `units`                   | Thematic sections (Units 1–3) holding title, description, `theme_color` banner hex, and display order.                       | `course_id` → `courses.id`; 1:N `skills`                          |
| `skills`                  | Individual nodes on the path tree; supports linear lock/unlock progression across units.                                     | `unit_id` → `units.id`; optional `required_previous_skill_id`     |
| `lessons`                 | Ordered lessons inside each skill with configurable `xp_reward` (default `10`).                                              | `skill_id` → `skills.id`; 1:N `exercises`                         |
| `exercises`               | Stores prompts, `content_json`, `options_json`, and server-only `correct_answer_json` + `explanation` (never sent pre-submit). | `lesson_id` → `lessons.id`                                        |
| `lesson_sessions`         | Tracks active or finished lesson attempts (`in_progress`, `completed`, `failed`, `abandoned`), current index, and mistakes.  | `user_id`, `lesson_id`                                            |
| `exercise_attempts`       | Records each submitted answer; enforces idempotent retries and prevents answering the same exercise twice in one session.    | Unique `(session_id, request_id)` and `(session_id, exercise_id)` |
| `user_lesson_completions` | Tracks distinct cleared lessons per learner so replaying a lesson awards `5 XP` without double-counting skill progress.      | Unique `(user_id, lesson_id)`                                     |
| `user_skill_progress`     | Persists `completed_lessons`, `total_lessons`, `crowns`, and `is_completed` per skill.                                       | Unique `(user_id, skill_id)`                                      |
| `daily_activities`        | Logs XP earned per UTC calendar day (`YYYY-MM-DD`) to drive the Daily XP Goal bar and streak calculation.                    | Unique `(user_id, activity_date)`                                 |

Seeded first load: Skill 1 Greetings is completed, Food is available, later skills are locked. Default learner starts at `30` XP, streak `1`, `5` hearts, daily goal `20`. Catalog size: 1 course, 3 units, 7 skills, 17 lessons, 85 exercises, 10 leaderboard users.

## Migrations and seed

From `backend/`:

```powershell
alembic upgrade head
python -m seed
python -m seed
```

```bash
alembic upgrade head
python -m seed
python -m seed
```

The seeder is idempotent: a second run inserts no duplicate courses, skills, lessons, exercises, or users, and it does not clobber later learner XP, hearts, or completions.

On Railway, `backend/start.sh` creates the SQLite parent directory, then runs `alembic upgrade head`, `python -m seed`, and Uvicorn with `--workers 1` after the volume is mounted.

## API

Base URL locally: `http://localhost:8000`. Errors use `{ "detail": "...", "code": "..." }`. Lesson and session payloads never include `correct_answer_json`.

| Method  | Path                                     | Notes                                                           |
| ------- | ---------------------------------------- | --------------------------------------------------------------- |
| `GET`   | `/health`                                | App + SQLite readiness                                          |
| `GET`   | `/api/v1/courses`                        | Active courses                                                  |
| `GET`   | `/api/v1/courses/{course_id}/path`       | Units, skills, lock state                                       |
| `GET`   | `/api/v1/lessons/{lesson_id}`            | Sanitized lesson; `403` if locked                               |
| `GET`   | `/api/v1/me/stats`                       | Stats after lazy heart regen                                    |
| `GET`   | `/api/v1/me/progress`                    | Completed lessons and skill progress                            |
| `GET`   | `/api/v1/profile`                        | Identity, stats, derived milestones                             |
| `PATCH` | `/api/v1/me/goal`                        | Daily XP goal `10`–`100`                                        |
| `POST`  | `/api/v1/me/reset`                       | Restore seeded demo progress                                    |
| `POST`  | `/api/v1/hearts/practice`                | Mocked `+1` heart                                               |
| `GET`   | `/api/v1/leaderboard`                    | Ranked by XP                                                    |
| `POST`  | `/api/v1/sessions`                       | Start/resume; `403` locked, `409` no hearts, `422` empty lesson |
| `GET`   | `/api/v1/sessions/{session_id}`          | Resume payload                                                  |
| `POST`  | `/api/v1/sessions/{session_id}/answers`  | Idempotent `request_id`                                         |
| `POST`  | `/api/v1/sessions/{session_id}/complete` | Award XP once after every exercise is answered                  |
| `POST`  | `/api/v1/sessions/{session_id}/abandon`  | Quit confirmation                                               |

### Examples

`GET /health`

```json
{ "status": "ok", "database": "ok" }
```

`GET /api/v1/me/stats`

```json
{
  "total_xp": 30,
  "current_streak": 1,
  "longest_streak": 1,
  "hearts": 5,
  "max_hearts": 5,
  "next_heart_in_seconds": null,
  "gems": 500,
  "daily_xp_goal": 20,
  "today_xp": 30
}
```

`POST /api/v1/sessions`

```json
{ "lesson_id": 4 }
```

Sanitized exercise excerpt from `GET /api/v1/lessons/4`:

```json
{
  "id": 4,
  "code": "food-1",
  "title": "A coffee please",
  "skill_title": "Food",
  "exercises": [
    {
      "id": 16,
      "exercise_type": "multiple_choice",
      "prompt": "Coffee",
      "instruction": "Choose the correct translation",
      "options_json": {
        "choices": [
          { "id": "a", "text": "Café" },
          { "id": "b", "text": "Agua" },
          { "id": "c", "text": "Pan" },
          { "id": "d", "text": "Manzana" }
        ]
      }
    }
  ]
}
```

`POST /api/v1/sessions/{session_id}/answers`

```json
{
  "exercise_id": 16,
  "request_id": "6f1c2d8a-9b44-4c2e-9d1a-2f0c8e7b1a11",
  "answer": { "choice_id": "a" }
}
```

```json
{
  "is_correct": true,
  "correct_answer_display": "Café",
  "explanation": null,
  "hearts_remaining": 5,
  "max_hearts": 5,
  "session_status": "in_progress",
  "current_exercise_index": 1,
  "correct_count": 1,
  "mistakes_count": 0
}
```

Locked lesson (`GET /api/v1/lessons/8` on a fresh demo learner):

```json
{
  "detail": "Complete all lessons in the previous skill to unlock this lesson.",
  "code": "SKILL_LOCKED"
}
```

## Tests

Backend, from `backend/` with the venv active:

```powershell
ruff check .
ruff format --check .
pytest
```

Frontend, from `frontend/`:

```powershell
npm run lint
npm run typecheck
npm test
npm run format:check
npm run build
npx playwright test
```

Playwright starts an isolated FastAPI process on port `8010` and Next.js on port `3010` against `backend/data/e2e-duolingo.db`, so the local `duolingo.db` is left alone.

## Deployment

This README describes the intended Vercel + Railway layout. GitHub push and hosting are performed separately.

### Backend on Railway

1. Create a Railway service from this repo with **root directory `backend/`**.
2. Railway should build `backend/Dockerfile` (`builder = "DOCKERFILE"` in `railway.toml`).
3. Attach a **persistent volume** mounted at `/data`.
4. Set environment variables:
   - `DATABASE_URL=sqlite:////data/duolingo.db` (**four slashes**)
   - `CORS_ORIGINS=https://<your-vercel-app>.vercel.app`
   - `APP_TIMEZONE=UTC`
5. Keep **one replica** (`numReplicas = 1`) and one Uvicorn worker (`--workers 1`).
6. **Disable zero-downtime / overlapping deploys.** SQLite on a volume cannot be mounted by two containers at once. In Railway: Service → Settings → Deploy, turn off overlapping deploys so the old replica stops before the new one starts.
7. Health check path: `/health`.
8. Confirm production logs show `alembic upgrade head` and `Seed completed.` after the volume mounts.
9. After the first successful deploy, restart or redeploy once and confirm learner progress is still present. Persistence is only proven after that restart test.

`start.sh` is normalized to LF in the Docker build and via `.gitattributes`.

Optional local image check, if Docker Desktop is running:

```powershell
docker build -t duolingo-sde-assignment-backend ./backend
```

### Frontend on Vercel

1. Import the same GitHub repo.
2. Set the Vercel **root directory** to `frontend`.
3. Set `NEXT_PUBLIC_API_BASE_URL` to the Railway HTTPS URL.
4. Deploy, then add the Vercel origin to Railway `CORS_ORIGINS` and redeploy the backend if the first CORS list was a placeholder.

### SQLite backup

From a Railway shell on the running replica (the image includes the `sqlite3` CLI):

```bash
sqlite3 /data/duolingo.db ".backup /tmp/duolingo-backup.sqlite"
```

Copy `/tmp/duolingo-backup.sqlite` off the container, and also take a Railway volume snapshot. WAL mode means `/data/duolingo.db-wal` and `/data/duolingo.db-shm` exist beside the main file; the `.backup` command produces a consistent snapshot.

## Assumptions & Limitations

- **Single Demo Learner (No Login/OAuth):** Following the assignment's simplified-auth scope, there is no sign-up or login gate. Every request resolves the seeded default learner (`demo_learner`, `User.is_default == True`). Using **Settings → RESET DEMO PROGRESS** (`POST /api/v1/me/reset`) restores the initial Skill 1 state (`30` XP, streak `1`, `5` hearts, daily goal `20`, Greetings completed, later skills locked, and no leftover sessions).
- **Single Seeded Course & Linear Unlocks:** One active course (**Spanish** for English speakers: 3 units, 7 skills, 17 lessons) is seeded. Skills unlock strictly in order via `required_previous_skill_id` once every active lesson in the previous skill is completed. First-time lesson completion awards `10 XP`; replaying an already-completed lesson awards `5 XP` without double-counting skill progress.
- **UTC Calendar Days & Lazy Heart Regeneration:** Daily XP (`today_xp`), `daily_activities`, and streak increments/resets are evaluated in **UTC** (`APP_TIMEZONE=UTC`) rather than per-client local timezones. Hearts regenerate lazily on reads/session starts (`1` heart every `30` UTC minutes up to `5`) instead of via a background cron worker, alongside the mocked `Refill (+1 Heart)` action (`POST /api/v1/hearts/practice`).
- **Server-Authoritative Lesson Loop:** Answer correctness, XP, streaks, unlocks, and heart deductions are evaluated exclusively by FastAPI (`correct_answer_json` is never sent to the browser before submission).
- **Mocked & Deferred Features:** Gems (`500` starting balance), leaderboard rivals (`9` seeded users in a static Bronze League), Streak Society, Friend Streaks, Super Duolingo, Shop, Quests, Practice Hub, audio/TTS, pronunciation/speaking checks, and extra languages remain mocked or Coming Soon UI placeholders.
- **Local Appearance & Single-Writer SQLite:** Dark Mode (`mts-duo-dark-mode`) is stored locally in `localStorage` (`OFF` by default) rather than on the backend. Persistence uses SQLite (WAL mode) on a single Railway replica (`--workers 1`, overlapping deploys disabled) — designed as an assignment-scale database rather than a multi-instance cluster.

## Links

- GitHub repository: [https://github.com/Lakshay-coder001/duolingo-sde-assignment](https://github.com/Lakshay-coder001/duolingo-sde-assignment)
- Live demo: [https://duolingo-sde-assignment.vercel.app](https://duolingo-sde-assignment.vercel.app)
