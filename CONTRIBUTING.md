# Contributing to RecipeHub

This document describes how our team works together on RecipeHub. Lucian, Parsa and Amir agreed these rules at our Sprint 1 planning meeting ([2026-10-25](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/meetings/2026-10-25.md)). Ayman joined in Sprint 3 and agreed to follow the same rules when he joined. Every rule below is backed by evidence from our repository.

**Repository:** https://github.com/Devops-Leftovers/COM619

| Member | Main role |
|---|---|
| Lucian Ciuraru | Backend (.NET), Azure, CI/CD |
| Parsa Bozorgpour | Frontend (React), Figma prototype |
| Amir Ansariesfad | Project management, documentation, monitoring, testing |
| Ayman | Backend and DevOps tasks (joined Sprint 3) |

## 1. Branching model

We use a simplified Git Flow:

| Branch | Purpose | How changes get in |
|---|---|---|
| `main` | Production. Always stable. | Pull request from `develop` at release time, using **Create a merge commit** |
| `develop` | Staging and default branch. Deployed to Azure automatically. | Pull requests from short-lived branches, using **Squash and merge** |
| `feature/<issue>-<name>` | New features and code | You commit here |
| `fix/<issue>-<name>` | Bug fixes | You commit here |
| `docs/<issue>-<name>` | Documentation | You commit here |
| `test/<issue>-<name>` | Tests only | You commit here |
| `ci/<issue>-<name>` | Pipeline changes | You commit here |
| `chore/<issue>-<name>` | Maintenance (licence headers, config) | You commit here |

Real examples: `feature/3-scaffold-solution`, `feature/12-azure-deploy`, `feature/6-frontend-export`, `docs/9-contributing`.

**Why:** a separate `develop` branch lets us integrate and deploy work to a staging environment without risking production. Short-lived branches keep pull requests small and easy to review.

- Never commit directly to `main` or `develop`.
- One issue = one branch = one pull request.
- Always create a **new branch from the latest `develop`** for each issue. Do not reuse an old branch after it has been squash-merged, because it still contains the old commits and can undo newer changes in `develop`.
- Branches are deleted automatically after merging (repo setting enabled on 29 Oct). **Never delete `develop`.**
- **Why `develop` → `main` uses a normal merge (not squash):** squashing would give `main` a commit that `develop` does not have, so the branches would drift apart and cause false conflicts at the next release.

📸 Evidence: [12-branches-before-cleanup.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/12-branches-before-cleanup.png)

## 2. Workflow for every task

```
Issue → Branch → Commits → Pull request → CI passes → Review & Approve → Squash and merge → Issue closes
```

1. Pick an issue from the [Kanban board](https://github.com/orgs/Devops-Leftovers/projects/2), assign yourself, and move it to **In Progress**.
2. Create a branch from the latest `develop`:
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/13-database-setup
   ```
3. Commit small, focused changes and push your branch.
4. Update your branch with the latest `develop` before opening the pull request, and fix any conflicts locally:
   ```bash
   git merge develop
   ```
5. Open a pull request into `develop`, write `Closes #<issue>`, and request a reviewer.
6. CI must pass and a teammate must approve.
7. **Squash and merge.** The linked issue closes automatically and moves to **Done** on the board.

**Why:** every change is traceable from the task (issue) to the code (commits) to the review (pull request). Anyone can see who did what, when and why.

**Example:** issue [#12](https://github.com/Devops-Leftovers/COM619/issues/12) "Deploy API to Azure App Service" → branch `feature/12-azure-deploy` → PR [#15](https://github.com/Devops-Leftovers/COM619/pull/15) → merged → issue closed automatically → deployment ran.

> **Note:** `Closes #n` only closes the issue automatically when the pull request targets the default branch (`develop`). For the release pull request into `main`, close the issue manually.

📸 Evidence: [01-sprint-1-milestone.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/01-sprint-1-milestone.png), [13-issues-closed-sprint-1.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/13-issues-closed-sprint-1.png)

## 3. Issues, labels and milestones

- Every task starts as a GitHub issue with a goal, steps and a "done when" line.
- Each issue has one owner (assignee), a label and a milestone.

| Label | Used for |
|---|---|
| `backend` | .NET API, database, authentication |
| `frontend` | React UI |
| `devops` | CI/CD, Azure, monitoring |
| `testing` | Unit, integration and acceptance tests |
| `documentation` | CONTRIBUTING, scrum notes, evidence, report |
| `security` | Vulnerability fixes, rate limiting, secrets |
| `dependencies` | Dependabot updates (added automatically) |

| Milestone | Dates | Goal |
|---|---|---|
| Sprint 1 | 23 Oct – 1 Nov 2026 | Setup, deployment, database, auth, frontend export |
| Sprint 2 | 2 – 15 Nov 2026 | Recipes, frontend connected to API, monitoring, acceptance tests |
| Sprint 3 | 16 Nov – 14 Dec 2026 | Favourites, profile, account deletion, security, Dependabot, v1.0.0 release |

📸 Evidence: [01-sprint-1-milestone.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/01-sprint-1-milestone.png), [09-kanban-board-initial-setup.jpeg](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/09-kanban-board-initial-setup.jpeg), [10-kanban-board-progress-2026-10-29.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/10-kanban-board-progress-2026-10-29.png)

## 4. Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for | Real example from our repo |
|---|---|---|
| `feat:` | New feature | `feat: scaffold RecipeHub solution with Api, Core, Infrastructure and Tests` |
| `fix:` | Bug fix | `fix: return 404 for private recipes` |
| `test:` | Tests | `test: add integration tests for login` |
| `docs:` | Documentation | `docs: add scrum notes 2026-10-29` (PR #17) |
| `ci:` | Pipeline changes | `ci: run workflow once per pull request` (PR #142) |
| `chore:` | Maintenance | `chore: add missing licence headers` (PR #143) |

**Why:** a consistent format makes the history easy to scan, and shows at a glance whether a change affects code, tests, the pipeline or documentation.

## 5. Pull requests

Every pull request must:

- have a clear title using the commit prefixes above
- link its issue in the description, e.g. `Closes #13`
- explain what changed and how it was tested
- pass all CI checks (lint, build, tests, security checks)
- be approved by at least one teammate before merging

**Good example:** PR [#5](https://github.com/Devops-Leftovers/COM619/pull/5) "Scaffold RecipeHub solution with health endpoint and CI". It closes two issues, lists the changes, says how it was tested, passed CI, and was approved by both teammates.

**Sprint 1 pull requests:**

| PR | Title | Author | Approved |
|---|---|---|---|
| [#1](https://github.com/Devops-Leftovers/COM619/pull/1) | chore: replace GPL-2.0 with Apache 2.0 licence | Lucian | – (merged before review rule) |
| [#5](https://github.com/Devops-Leftovers/COM619/pull/5) | Scaffold RecipeHub solution with health endpoint and CI | Lucian | ✅ |
| [#15](https://github.com/Devops-Leftovers/COM619/pull/15) | ci: add deploy job to Azure App Service | Lucian | – (see lesson below) |
| [#16](https://github.com/Devops-Leftovers/COM619/pull/16) | docs: add CONTRIBUTING.md and Sprint 1 planning note | Amir | ✅ |
| [#17](https://github.com/Devops-Leftovers/COM619/pull/17) | docs: add scrum notes 2026-10-29 | Amir | ✅ |
| [#18](https://github.com/Devops-Leftovers/COM619/pull/18) | docs: add project Evidence folder | Amir | ✅ |

**Lessons learned:**

- **Sprint 1:** PR #15 was merged without a formal approval. Since 29 October, every PR must be approved before merging.
- **Sprint 3:** PR #107 was merged while CI was failing, which broke `develop` until a fix was cherry-picked. Since then, the reviewer checks that all checks are green before approving.

📸 Evidence: [04-pr-reviewed-and-approved.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/04-pr-reviewed-and-approved.png), [11-pull-requests-merged.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/11-pull-requests-merged.png)

## 6. Code reviews

- Review requested pull requests within 24 hours.
- Use **Approve** or **Request changes**, not only comments.
- Be specific and kind: explain *why* something should change.
- Do not approve a pull request while any CI check is red.
- If there is no review after 48 hours, the author may merge with a comment explaining why.
- Our free GitHub organisation allows only one requested reviewer per pull request on a private repository, so we alternate reviewers to share the review work.

**Why:** reviews catch mistakes early, spread knowledge across the team (important because only Lucian knew C# at the start), and give every member visible contributions.

## 7. Continuous Integration and Deployment

Every push to `develop` or `main`, and every pull request, runs our GitHub Actions workflow ([.github/workflows/ci.yml](https://github.com/Devops-Leftovers/COM619/blob/develop/.github/workflows/ci.yml)):

```
Backend:   Build, lint and test ─────────────────────────────► Deploy to Azure (API)
           (restore → vulnerable NuGet check → dotnet format
            → build → 52 integration tests with coverage)

Frontend:  Frontend lint, format and build ─┐
           (npm ci → npm audit → ESLint      ├──────────────► Deploy frontend
            → Prettier → build)              │
           Playwright acceptance tests ──────┘
```

- **Deploy jobs only run on a push to `develop` or `main`**, never on pull requests, and only after the jobs they depend on pass (`needs:`).
- Deployment uses **OpenID Connect (OIDC)**, so no Azure passwords are stored in GitHub.
- The build **fails** if a vulnerable NuGet package is found or `npm audit` finds a high-severity issue in production dependencies.
- A pull request **must not be merged if CI fails**. Branch protection is not available on our free plan for a private repository, so this is a team rule that reviewers enforce.
- Run `dotnet format` (backend) and `npm run lint` / Prettier (frontend) before committing, otherwise the lint steps fail.

**Why:** automated checks catch problems before code reaches the shared branch, and automatic deployment means every merged change is live and testable within minutes.

📸 Evidence: [03-ci-first-green-run.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/03-ci-first-green-run.png), [06-deploy-failed-oidc-error.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/06-deploy-failed-oidc-error.png), [07-deploy-pipeline-green.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/07-deploy-pipeline-green.png), [08-live-health-endpoint.png](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1/08-live-health-endpoint.png), [sprint-3 evidence](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-3)

## 8. Dependency updates (Dependabot)

Dependabot ([.github/dependabot.yml](https://github.com/Devops-Leftovers/COM619/blob/develop/.github/dependabot.yml)) checks npm, NuGet and GitHub Actions dependencies **weekly**.

- Minor and patch updates are **grouped into one pull request** to reduce noise and CI runs.
- Major version updates are ignored, because they can contain breaking changes and need a planned upgrade.
- Dependabot pull requests follow the same rules as everyone else's: CI must pass and a teammate must approve before merging.
- If a Dependabot pull request has conflicts, comment `@dependabot rebase` instead of editing its branch by hand.

## 9. Releases

At the end of the project, `develop` is released to production:

1. Announce a code freeze, so nothing new is merged into `develop`.
2. Check that the latest CI run on `develop` is green and that `/health` returns `Healthy`.
3. Open a pull request from `develop` into `main` and get it approved.
4. Merge with **Create a merge commit** (not squash). Do not delete `develop`.
5. Wait for the deployment on `main` to finish, then check the live site.
6. Publish a GitHub Release with a tag such as `v1.0.0`, targeting `main`, with generated release notes.
7. Close the release issue and the sprint milestone manually.

## 10. Definition of Done

An issue is done when:

- [ ] the code is reviewed, approved and merged into `develop`
- [ ] tests are written and passing, and the coverage report has been checked
- [ ] linting and formatting pass with no warnings
- [ ] the change is deployed to Azure and checked
- [ ] the issue is closed and linked to its pull request
- [ ] evidence (screenshot) is saved in `docs/Evidence/sprint-N/` if it shows something new

## 11. Licence

All code is licensed under the Apache License 2.0 (see [LICENSE](https://github.com/Devops-Leftovers/COM619/blob/develop/LICENSE)). Add this header at the top of every new source file:

```
// Copyright 2026 COM619 RecipeHub Team
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
```

## 12. Running the project locally

### Backend (.NET 10)

```bash
git clone https://github.com/Devops-Leftovers/COM619.git
cd COM619
git checkout develop
dotnet build
dotnet test
dotnet run --project backend/RecipeHub.Api
```

Then open `https://localhost:<port>/health`. It should return `Healthy`.

Secrets (the database connection string and the JWT signing key) are **never committed**. Locally they are stored with `dotnet user-secrets`; in Azure they are set in the App Service configuration.

### Frontend (React + Vite)

```bash
cd frontend
npm ci
npm run dev
```

Copy `.env.example` to `.env` and set the API URL (the local backend or the live API). Then open the address Vite prints (usually `http://localhost:5173`).

Useful commands: `npm run lint`, `npm test` (Vitest), `npx playwright test` (acceptance tests).

### Live application

- Web app: https://recipehub-web-lucianc-g4bnaufhb9cyfra3.switzerlandnorth-01.azurewebsites.net
- API health: https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net/health

> The app runs on an Azure for Students subscription (Free F1 plan without "Always On", and a serverless database that auto-pauses). After inactivity, the first load can take a few minutes. Refresh if it times out.

## 13. Meetings and communication

- Weekly scrum in class, plus extra team sessions in the library when needed.
- Notes are saved in [docs/meetings/](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/meetings) as `YYYY-MM-DD.md`, through a pull request.
- Each sprint ends with a review and retrospective (keep / stop / start).
- Day-to-day communication happens in our team WhatsApp group. Decisions are recorded in the scrum notes or on the relevant issue.

## 14. Design and style guide

The UI follows the RecipeHub design system from our Figma Make prototype: colours (Herb green `#245C3B`, Warm cream `#F7F3E9`), typography (DM Serif Display for headings, DM Sans for body text) and reusable components.

📸 Evidence: 02A–02D prototype style guide screenshots in [docs/Evidence/sprint-1/](https://github.com/Devops-Leftovers/COM619/blob/develop/docs/Evidence/sprint-1)
