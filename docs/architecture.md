# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Use React route components in `octofit-tracker/frontend/src` to keep each capability visible in its own route. Use a shared API client for relative `/api` requests, with loading, empty, success, and accessible error states handled in presentation components.
- Logic tier decision: Keep Express route handlers thin and delegate persistence and aggregation to focused service helpers in `octofit-tracker/backend/src/services`. Validate request fields and IDs before querying Mongoose so invalid references return deliberate 4xx responses instead of cast errors.
- Data tier decision: Define required, typed Mongoose schemas in `octofit-tracker/backend/src/models`, seed representative users, teams, activities, and workouts, and make seeding idempotent by updating only seeded fixtures while preserving unrelated records.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and `minutes`; validate both IDs and verify that the referenced user and team exist; create an activity with valid ID references, positive computed points, and `occurredAt`, then expose creation and listing through `/api/activities`.
- Team management approach: Reject teams without a name with `400`, require a mascot, default an omitted `members` array to an empty array, and create/list teams with submitted names, mascots, and member IDs.
- Leaderboard approach: Aggregate activity `points` by team ID, join the totals to team names, sort highest total first, and add 1-based ranks for the `/api/leaderboard` response.
- Workout suggestions approach: Find the seeded user by email, derive a recent activity pattern or fitness goal, select workouts with the matching focus, and return a first suggestion with a clear reason. Return a deliberate 4xx for unknown email addresses.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Failure means a Mongoose model, required-field validation, reference field, or seed contract is incomplete.
  - Run this first after completing the data tier.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Failure means an Express route or service does not satisfy the API contract, including validation, status codes, persistence, aggregation, or suggestion behavior.
  - Run after the data tier passes and again after each logic-tier capability.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Failure means a route, API client request, rendered field, loading state, empty state, or accessible error state does not match the presentation contract.
  - Run after the API contract passes.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Failure means the backend has a TypeScript or project-compilation problem even if runtime contract tests pass.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Failure means the frontend has a TypeScript, Vite, or bundling problem even if component tests pass.

### Observed baseline

- Data tier: 4 of 5 tests fail because required User, Team, Activity, and Workout fields are not enforced; the idempotent seed test passes.
- API tier: 4 of 4 tests fail with unfinished route behavior: invalid activity/team requests do not return the contract status, the leaderboard is empty, and workout suggestions lack matching output.
- Presentation tier: 15 of 15 tests fail because the routes and shared API behavior do not yet provide the required rendered data or states.
- Build checks and frontend/backend implementation should follow the tier test loop above. Stop and fix the smallest failing contract before moving to the next tier.
