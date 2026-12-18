# RecipeHub

Current release: [v1.0.0](https://github.com/Devops-Leftovers/COM619/releases/tag/v1.0.0)

RecipeHub is a recipe-sharing web app built by a team of four students for the **COM619 DevOps** module at Solent University. Anyone can browse and search community recipes; signed-in users can publish their own recipes, keep private ones, save favourites and manage their account.

The project's focus is the **DevOps lifecycle** around the app: version control and code review, automated testing, continuous integration and deployment to Azure, and monitoring in production.

## Live application

| | URL |
|---|---|
| Frontend | https://recipehub-web-lucianc-g4bnaufhb9cyfra3.switzerlandnorth-01.azurewebsites.net |
| API health check | https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net/health |

> Both apps run on Azure's free tier, so the first request after a quiet period can take 20–60 seconds while the apps and the serverless database wake up (see [Known limitations](#known-limitations)).

## Features

- Browse, search (title, description or author) and page through public recipes
- Recipe pages with ingredients and step-by-step method
- Register and log in (JWT authentication)
- Create, edit and delete your own recipes, public or private
- "My recipes" dashboard with like counts
- Save favourites; a recipe's like count is the number of users who saved it
- Profile settings: display name, bio, dark mode and measurement units
- Delete account, confirmed with your password (removes your recipes and favourites)
- Accessibility options: dark mode, larger text, high contrast and a colour-vision-friendly palette

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[Frontend<br/>React + Vite<br/>Azure App Service]
    F -- HTTPS + JWT --> A[API<br/>ASP.NET Core 10<br/>Azure App Service]
    A -- EF Core --> D[(Azure SQL Database)]
    A -. telemetry .-> M[Application Insights]
    G[GitHub Actions] -- OIDC deploy --> F
    G -- OIDC deploy --> A
```

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| API | ASP.NET Core 10 Web API, ASP.NET Core Identity, JWT bearer authentication |
| Data | Entity Framework Core, SQL Server (LocalDB locally, Azure SQL in production) |
| Hosting | Azure App Service (Linux, Switzerland North) for both apps |
| Monitoring | Application Insights, availability test and alerts, `/health` endpoint with database check |
| CI/CD | GitHub Actions, OpenID Connect (OIDC) login to Azure |

The backend follows a **clean architecture** split: `RecipeHub.Core` holds the entities and has no dependencies, `RecipeHub.Infrastructure` holds the database and identity code, and `RecipeHub.Api` holds the controllers and request/response contracts.

## Repository structure

```
.
├── .github/workflows/ci.yml        CI/CD pipeline
├── backend/
│   ├── RecipeHub.Api/              Controllers, DTOs, JWT, Program.cs
│   ├── RecipeHub.Core/             Entities (Recipe, Ingredient, Step, Favourite)
│   └── RecipeHub.Infrastructure/   EF Core DbContext, configurations, migrations, seed data, Identity
├── frontend/
│   ├── src/                        React app, API client (src/api) and Vitest tests
│   └── e2e/                        Playwright acceptance tests
├── tests/RecipeHub.Api.Tests/      xUnit integration tests for the API
├── docs/
│   ├── meetings/                   Scrum meeting notes
│   └── Evidence/                   Screenshots for each sprint
├── CONTRIBUTING.md                 Team workflow and rules
└── RecipeHub.slnx                  .NET solution
```

## API overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | – | API and database health |
| POST | `/api/auth/register` | – | Create an account, returns a JWT |
| POST | `/api/auth/login` | – | Log in, returns a JWT |
| GET | `/api/auth/me` | ✔ | Current user's profile |
| PUT | `/api/auth/me` | ✔ | Update profile (display name, bio, dark mode, units) |
| DELETE | `/api/auth/me` | ✔ | Delete account; body `{ "password": "..." }` |
| GET | `/api/recipes?search=&page=&pageSize=` | – | Public recipes, searchable and paged (max 50 per page) |
| GET | `/api/recipes/{id}` | – | Recipe detail; private recipes only for their author |
| GET | `/api/recipes/mine` | ✔ | Your recipes, public and private |
| POST | `/api/recipes` | ✔ | Create a recipe |
| PUT | `/api/recipes/{id}` | ✔ | Update your recipe |
| DELETE | `/api/recipes/{id}` | ✔ | Delete your recipe |
| GET | `/api/favourites` | ✔ | Your saved recipes |
| POST | `/api/recipes/{id}/favourite` | ✔ | Save a recipe (idempotent) |
| DELETE | `/api/recipes/{id}/favourite` | ✔ | Remove from favourites (idempotent) |

Status codes are consistent across the API: **401** not logged in, **400** invalid data, **403** someone else's public recipe, **404** someone else's private recipe (so its existence is not revealed).

## Running locally

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download) and SQL Server LocalDB (included with Visual Studio)
- [Node.js 22](https://nodejs.org/)
- EF Core tools: `dotnet tool install --global dotnet-ef`

### API

```bash
# 1. Set a JWT signing key (stored outside the repo in user-secrets)
dotnet user-secrets set "Jwt:Key" "<a long random key, e.g. from: openssl rand -base64 48>" --project backend/RecipeHub.Api

# 2. Create the local database with seed data
dotnet ef database update --project backend/RecipeHub.Infrastructure --startup-project backend/RecipeHub.Api

# 3. Run the API
dotnet run --project backend/RecipeHub.Api
```

The API runs on `https://localhost:7198`. `backend/RecipeHub.Api/RecipeHub.Api.http` contains ready-made requests for VS Code / Visual Studio.

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

Leave `VITE_API_URL` unset locally; the Vite dev server proxies `/api` to the local API.

### Configuration

| Setting | Local | Azure |
|---|---|---|
| `ConnectionStrings:DefaultConnection` | LocalDB in `appsettings.Development.json` | App Service connection string |
| `Jwt:Key` | user-secrets | App Service app setting `Jwt__Key` |
| `Cors:AllowedOrigins` | not needed (Vite proxy) | `Cors__AllowedOrigins__0` = frontend URL |
| `Database:MigrateOnStartup` | off | `true`, so migrations run on deploy |

No secrets are stored in the repository.

## Testing

| Type | Tool | Command |
|---|---|---|
| API integration tests | xUnit, `WebApplicationFactory`, EF Core InMemory | `dotnet test` |
| Frontend unit tests | Vitest, Testing Library | `cd frontend && npm test` |
| Acceptance tests | Playwright | `cd frontend && npx playwright test` |
| Linting and formatting | `dotnet format`, ESLint, Prettier | `dotnet format --verify-no-changes`, `npm run lint`, `npm run format:check` |

The integration tests start the real API in memory and cover authentication, recipe CRUD and ownership rules, favourites and like counts, account deletion, CORS and the health check. Code coverage is collected in CI and uploaded as a build artifact.

## CI/CD pipeline

`.github/workflows/ci.yml` runs once on every pull request, and on pushes to `develop` and `main`:

1. **Build, lint and test (backend):** restore, `dotnet format` check, release build, tests with coverage
2. **Frontend lint, format and build:** ESLint, Prettier check, production build
3. **Playwright acceptance tests**, with the HTML report uploaded as an artifact
4. **Deploy to Azure (API)** and **Deploy frontend:** only on pushes to `develop` or `main`, and only after the jobs above pass

Security checks: the build fails if `dotnet list package --vulnerable` or `npm audit` (production dependencies) finds a known high-severity vulnerability.

Dependabot opens weekly grouped update PRs for NuGet, npm and GitHub Actions; major-version updates are deferred and reviewed manually.

Deployment uses **OpenID Connect**: GitHub requests a short-lived token from Microsoft Entra ID, so no Azure passwords or publish profiles are stored in GitHub. The deployment identity only has the *Website Contributor* role on the project's resource group. Database migrations are applied automatically when the API starts.

## Monitoring

- `/health` reports the API's status and checks the database connection
- Application Insights collects requests, failures and response times from the API
- An Application Insights availability test and alert rules were used during development. The availability test was later disabled because its frequent `/health` calls, which include a database check, used up the free database and App Service quotas (see [Known limitations](#known-limitations)).

## Security

- Passwords are hashed by ASP.NET Core Identity (minimum 8 characters, an uppercase letter and a digit)
- JWT validation of issuer, audience, signature and lifetime
- The same error message for an unknown email or a wrong password, so accounts can't be discovered through login
- Users can only edit or delete their own recipes; the author is taken from the token, never from the request body
- CORS only allows the deployed frontend's origin
- HTTPS only, TLS 1.2 minimum, FTP and basic-auth publishing disabled on App Service
- Account deletion requires the current password
- NuGet audit warnings are acted on (for example, a vulnerable transitive package was pinned to a patched version)
- Login and register are rate-limited to 10 requests per minute per IP address (HTTP 429 above the limit), to prevent password brute-forcing
- Automated dependency scanning in CI and Dependabot updates

## Team workflow

We use a simplified Git Flow:

- `main` is production and `develop` is staging (the default branch)
- Every task is a GitHub issue on the project's Kanban board, grouped into sprint milestones
- One branch per issue (`feature/<issue>-<name>`, `fix/...`, `docs/...`), created from the latest `develop`
- Pull requests into `develop` need a passing CI run and an approving review, and are squash-merged
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- Releases merge `develop` into `main`

Full details are in [CONTRIBUTING.md](CONTRIBUTING.md). Meeting notes are in [`docs/meetings`](docs/meetings) and sprint evidence in [`docs/Evidence`](docs/Evidence).

## Known limitations

- **Free-tier hosting:** the App Service F1 plan has no "Always On" and a daily CPU quota, and Azure SQL's free serverless tier auto-pauses. This keeps the project at no cost but causes slow first requests and, under heavy use, the app being stopped until the quota resets. A Basic (B1) plan with Always On would remove both.
- **Free database allowance:** Azure SQL's free offer includes a monthly compute allowance. Constant health checks used it up in December, which paused the database and took the API offline. Overage billing was enabled as a temporary fix, and Basic App Service plans were not available because Azure for Students has no quota for them.
- **Shared staging and production:** `develop` and `main` deploy to the same apps. Separate staging resources (or deployment slots on a paid plan) would be the next step.
- **Photos** are stored as URLs; uploading images to Azure Blob Storage is planned future work.
- **Comments** on recipes are currently kept in the browser only.

## Team

| Member | Role |
|---|---|
| Lucian Ciuraru | Backend API, Azure infrastructure, CI/CD |
| Parsa Bozorgpour | Frontend (React) and UI design |
| Amirhossein Ansariesfad | Project management, documentation, monitoring and testing |
| Ayman Alaoudi Ismaili | Security, DevOps (Dependabot, CI) and backend features |

## Licence

Licensed under the [Apache License 2.0](LICENSE).
