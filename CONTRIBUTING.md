# Contributing to RecipeHub

This document describes how our team (Lucian, Parsa, Amir) works together on RecipeHub. All three members agreed these rules at our Sprint 1 planning meeting ([2026-10-25](docs/meetings/2026-10-25.md)), and every rule below is backed by evidence from our repository.

Repository: https://github.com/Devops-Leftovers/COM619

---

## 1. Branching model

We use a simplified **Git Flow**:

| Branch | Purpose | How changes get in |
|---|---|---|
| `main` | Production. Always stable. | Pull request from `develop` at the end of each sprint, using **Create a merge commit** |
| `develop` | Staging and **default branch**. Deployed to Azure automatically. | Pull requests from short-lived branches, using **Squash and merge** |
| `feature/<issue>-<name>` | New features and code | You commit here |
| `docs/<issue>-<name>` | Documentation | You commit here |
| `fix/<issue>-<name>` | Bug fixes | You commit here |

**Real examples from Sprint 1:** `feature/3-scaffold-solution`, `feature/12-azure-deploy`, `feature/6-frontend-export`, `docs/9-contributing`.

**Why:** a separate `develop` branch lets us integrate and deploy work to a staging environment without risking production. Short-lived branches keep pull requests small and easy to review.

- Never commit directly to `main` or `develop`.
- One issue = one branch = one pull request.
- Branches are **deleted automatically** after merging (repo setting enabled on 29 Oct).
- Why `develop` → `main` uses a normal merge (not squash): squashing would give `main` a commit that `develop` does not have, so the branches would drift apart and cause false conflicts at the next release.

📸 Evidence: [`12-branches-before-cleanup.png`](docs/Evidence/sprint-1/12-branches-before-cleanup.png)

---

## 2. Workflow for every task

```
Issue → Branch → Commits → Pull request → CI passes → Review & Approve → Squash and merge → Issue closes
```

1. **Pick an issue** from the [Kanban board](https://github.com/orgs/Devops-Leftovers/projects/2), assign yourself, and move it to **In Progress**.
2. **Create a branch** from the latest `develop`:
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/13-database-setup
   ```
3. **Commit** small, focused changes and push your branch.
4. **Update your branch** with the latest `develop` before opening the pull request, and fix any conflicts locally:
   ```bash
   git merge develop
   ```
5. **Open a pull request** into `develop`, write `Closes #<issue>`, and request a reviewer.
6. **CI must pass** and a teammate must **approve**.
7. **Squash and merge.** The linked issue closes automatically and moves to **Done** on the board.

**Why:** every change is traceable from the task (issue) to the code (commits) to the review (pull request). Anyone can see who did what, when and why.

**Example:** issue [#12](https://github.com/Devops-Leftovers/COM619/issues/12) "Deploy API to Azure App Service" → branch `feature/12-azure-deploy` → PR [#15](https://github.com/Devops-Leftovers/COM619/pull/15) → merged → issue closed automatically → deployment ran.

📸 Evidence: [`01-sprint-1-milestone.png`](docs/Evidence/sprint-1/01-sprint-1-milestone.png), [`13-issues-closed-sprint-1.png`](docs/Evidence/sprint-1/13-issues-closed-sprint-1.png)

---

## 3. Issues, labels and milestones

- Every task starts as a **GitHub issue** with a goal, steps and a "done when" line.
- Each issue has one **owner** (assignee), a **label** and a **milestone**.

| Label | Used for |
|---|---|
| `backend` | .NET API, database, authentication |
| `frontend` | React UI |
| `devops` | CI/CD, Azure, monitoring |
| `testing` | Unit, integration and acceptance tests |
| `documentation` | CONTRIBUTING, scrum notes, evidence, report |

| Milestone | Dates | Goal |
|---|---|---|
| Sprint 1 | 23 Oct – 1 Nov 2026 | Setup, deployment, database, auth, frontend export |
| Sprint 2 | 2 – 15 Nov 2026 | Recipes, photos, frontend connected to API, monitoring |
| Sprint 3 | 16 – 29 Nov 2026 | Social features, profile, acceptance tests |

📸 Evidence: [`01-sprint-1-milestone.png`](docs/Evidence/sprint-1/01-sprint-1-milestone.png), [`09-kanban-board-initial-setup.jpeg`](docs/Evidence/sprint-1/09-kanban-board-initial-setup.jpeg), [`10-kanban-board-progress-2026-10-29.png`](docs/Evidence/sprint-1/10-kanban-board-progress-2026-10-29.png)

---

## 4. Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for | Real example from our repo |
|---|---|---|
| `feat:` | New feature | `feat: scaffold RecipeHub solution with Api, Core, Infrastructure and Tests` |
| `fix:` | Bug fix | `fix: return 404 for private recipes` |
| `test:` | Tests | `test: add integration tests for login` |
| `docs:` | Documentation | `docs: add scrum notes 2026-10-29` (PR #17) |
| `ci:` | Pipeline changes | `ci: add deploy job to Azure App Service` (PR #15) |
| `chore:` | Maintenance | `chore: replace GPL-2.0 with Apache 2.0 licence` (PR #1) |

**Why:** a consistent format makes the history easy to scan, and shows at a glance whether a change affects code, tests, the pipeline or documentation.

---

## 5. Pull requests

Every pull request must:

- have a clear title using the commit prefixes above
- link its issue in the description, e.g. `Closes #13`
- explain **what** changed and **how it was tested**
- pass all CI checks (lint, build, tests)
- be **approved** by at least one teammate before merging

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

**Lesson learned:** PR #15 was merged without a formal approval. Since 29 October, every PR must be approved before merging.

📸 Evidence: [`04-pr-reviewed-and-approved.png`](docs/Evidence/sprint-1/04-pr-reviewed-and-approved.png), [`11-pull-requests-merged.png`](docs/Evidence/sprint-1/11-pull-requests-merged.png)

---

## 6. Code reviews

- Review requested pull requests within **24 hours**.
- Use **Approve** or **Request changes**, not only comments.
- Be specific and kind: explain *why* something should change.
- If there is no review after **48 hours**, the author may merge with a comment explaining why.
- Our free GitHub organisation allows only **one requested reviewer** per pull request on a private repository, so we **alternate reviewers** to share the review work.

**Why:** reviews catch mistakes early, spread knowledge across the team (important because only Lucian knows C#), and give every member visible contributions.

---

## 7. Continuous Integration and Deployment

Every push and pull request runs our GitHub Actions workflow ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):

```
Build, lint and test  ──passes──►  Deploy to Azure
(restore → format check → build →   (only on push to develop / main;
 test with coverage → upload report)  OIDC login, no stored passwords)
```

- A pull request **cannot be merged** if CI fails.
- Run `dotnet format` before committing, otherwise the lint step fails.
- Deployment only happens after tests pass (`needs: quality`), and only on `develop` or `main`.

**Why:** automated checks catch problems before code reaches the shared branch, and automatic deployment means every merged change is live and testable within minutes.

📸 Evidence: [`03-ci-first-green-run.png`](docs/Evidence/sprint-1/03-ci-first-green-run.png), [`06-deploy-failed-oidc-error.png`](docs/Evidence/sprint-1/06-deploy-failed-oidc-error.png), [`07-deploy-pipeline-green.png`](docs/Evidence/sprint-1/07-deploy-pipeline-green.png), [`08-live-health-endpoint.png`](docs/Evidence/sprint-1/08-live-health-endpoint.png)

---

## 8. Definition of Done

An issue is **done** when:

- [ ] the code is reviewed, approved and merged into `develop`
- [ ] tests are written and passing, and coverage has not dropped
- [ ] linting passes with no warnings
- [ ] the change is deployed to Azure and checked
- [ ] the issue is closed and linked to its pull request
- [ ] evidence (screenshot) is saved in `docs/Evidence/sprint-N/` if it shows something new

---

## 9. Licence

All code is licensed under the **Apache License 2.0** (see [`LICENSE`](LICENSE)). Add this header at the top of every new source file:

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

---

## 10. Running the project locally

### Backend (.NET 10)

```bash
git clone https://github.com/Devops-Leftovers/COM619.git
cd COM619
git checkout develop
dotnet build
dotnet test
dotnet run --project backend/RecipeHub.Api
```

Then open `https://localhost:<port>/health`. It should return **Healthy**.

Live API: https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net/health

### Frontend

```bash
cd frontend
npm install
npm run dev
```

*(To be completed once the frontend export, issue #6, is merged.)*

---

## 11. Meetings and communication

- **Weekly scrum** in class, plus extra team sessions in the library when needed.
- Notes are saved in [`docs/meetings/`](docs/meetings/) as `YYYY-MM-DD.md`, through a pull request.
- Each sprint ends with a **review and retrospective** (keep / stop / start).
- Day-to-day communication happens in our team WhatsApp group. Decisions are recorded in the scrum notes or on the relevant issue.

| Date | Meeting | Notes |
|---|---|---|
| 25 Oct 2026 | Sprint 1 planning | [2026-10-25.md](docs/meetings/2026-10-25.md) |
| 29 Oct 2026 | Sprint 1 progress | [2026-10-29.md](docs/meetings/2026-10-29.md) |

---

## 12. Design and style guide

The UI follows the RecipeHub design system from our Figma Make prototype: colours (Herb green `#245C3B`, Warm cream `#F7F3E9`), typography (DM Serif Display for headings, DM Sans for body text) and reusable components.

📸 Evidence: `02A`–`02D` prototype style guide screenshots in [`docs/Evidence/sprint-1/`](docs/Evidence/sprint-1/)
