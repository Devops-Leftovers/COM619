# Sprint 3 Evidence (16 November – 18 December 2026)

Screenshots showing the DevOps practices used in Sprint 3, in the order they happened. Subscription IDs have been blurred.

| # | File | What it shows | Brief requirement |
|---|---|---|---|
| 01 | `01-issue-83-deploy-frontend.png` | Issue #83: Static Web Apps was blocked by the Azure for Students region policy, so the frontend was moved to App Service | Project management, troubleshooting (reflection) |
| 02 | `02-frontend-app-service-security-settings.png` | Frontend App Service hardened: FTP and basic-auth publishing off, HTTPS only, TLS 1.2 minimum | Security |
| 03 | `03-frontend-deploy-pipeline-green.png` | Pipeline on `develop` deploying the frontend after lint, build and Playwright pass | Continuous Deployment |
| 04 | `04-live-frontend-cannot-load-recipes-before-cors-fix.png` | Live frontend before CORS was configured on the API: the browser blocks the API calls | Troubleshooting |
| 05 | `05-live-cors-preflight-and-register-200.png` | Browser network tab after the fix: CORS preflight 204, register and `/me` 200 against the live API | Deployed application, integration |
| 06 | `06-live-homepage-recipes-from-api.png` | Live site showing the seeded recipes loaded from the API and Azure SQL | Deployed application |
| 07 | `07-sprint-3-issues-created.png` | Sprint 3 issues created from a review of the repository, each with a label, assignee and milestone | Project management |
| 08 | `08-ci-tests-fail-missing-my-recipes-endpoint.png` | CI integration tests failing because the My recipes endpoint wasn't committed | Automated testing |
| 09 | `09-ci-green-after-fix-my-recipes.png` | The same PR green after the fix | Continuous Integration |
| 10 | `10-favourites-pr-all-checks-green.png` | Favourites and likes PR (new table and migration) passing all checks | Continuous Integration |
| 11 | `11-old-branch-pr-merge-conflicts.png` | A PR from a reused, already squash-merged branch with conflicts in 5 files | Version control (reflection) |
| 12 | `12-old-branch-would-revert-backend.png` | Diff showing that merging it would have deleted the favourites, my-recipes and delete-account backend | Version control, code review |
| 13 | `13-cherry-pick-conflict-resolution.png` | Only the new commit cherry-picked onto a fresh branch, keeping the original author | Version control, teamwork |
| 14 | `14-dependabot-first-prs.png` | Dependabot opening dependency update PRs automatically, each tested by CI | Security, dependency management |
| 15 | `15-dependabot-config-path-typo.png` | Typo in the Infrastructure path in `dependabot.yml`, found in review and fixed | Code review |
| 16 | `16-ci-eslint-not-found.png` | Frontend job failing because a CI change removed the dependency install step | Troubleshooting |
| 17 | `17-ci-nuget-vulnerabilities-detected.png` | New CI security check failing the build: one high and one moderate vulnerable package | Security, Continuous Integration |
| 18 | `18-patch-10-0-11-still-vulnerable.png` | The latest 10.0.x patch still flagged, so 11.0.1 was pinned instead | Security (decision) |
| 19 | `19-no-vulnerable-packages-after-fix.png` | All four projects reporting no vulnerable packages after the fix | Security |
| 20 | `20-dependabot-security-pr-all-checks-passed.png` | The Dependabot and security-checks PR passing all checks before merge | Continuous Integration |
| 21 | `21-dependabot-16-individual-prs.png` | 16 individual Dependabot PRs after the config fix, including risky major-version updates | Dependency management (reflection) |
| 22 | `22-dependabot-after-grouping.png` | After grouping updates and deferring major versions, Dependabot closed the major-version PRs | Dependency management |
| 23 | `23-rate-limiting-pr-140.png` | Rate limiting on login and register (10 per minute per IP, HTTP 429), with tests | Security |
| 24 | `24-ayman-prs-ci-5-of-5-checks.png` | Merged PRs; after removing duplicate CI runs each PR shows 5/5 checks instead of 10/10 | CI optimisation, teamwork |
| 25 | `25-web-app-quota-exceeded.png` | Azure stopped the frontend: "Quota exceeded" on the free F1 plan | Monitoring, incident |
| 26 | `26-web-app-cpu-metrics-30-days.png` | Frontend CPU metrics: CPU was not the limit that was hit | Monitoring |
| 27 | `27-api-cpu-drops-to-zero-8-dec.png` | API CPU dropping to zero on 8 December: the first sign of the outage | Monitoring, incident detection |
| 28 | `28-api-503-service-unavailable.png` | The live API returning 503 | Incident |
| 29 | `29-database-free-offer-limits-reached.png` | Root cause: the free Azure SQL allowance was used up (0 vCore seconds left) and the database paused | Monitoring, root cause analysis |
| 30 | `30-database-overage-cost-summary.png` | Fix: overage billing enabled with 1 vCore and auto-pause to keep the cost minimal | Cost management |
| 31 | `31-database-online-overage-enabled.png` | Database back online with overage billing enabled | Incident resolution |
| 32 | `32-api-quota-exceeded-status.png` | API stopped by the App Service daily quota after the crash-restart loop | Incident |
| 33 | `33-b1-scale-up-blocked-student-quota.png` | Scaling to B1 refused: Azure for Students has no quota for paid App Service tiers | Platform constraints (reflection) |
| 34 | `34-api-403-web-app-stopped.png` | The API stopped until the daily quota reset | Incident |

## Incident summary (database free-quota outage)

1. **Detection:** API CPU metrics dropped to zero on 8 December, and the live API returned 503.
2. **Diagnosis:** the database blade showed the free serverless allowance was exhausted, so the database had auto-paused and the API failed at startup.
3. **Root cause:** the Application Insights availability test called `/health` (which checks the database) every few minutes from several locations, keeping the database awake around the clock.
4. **Fix:** the availability test was disabled and overage billing enabled with minimal compute and auto-pause.
5. **Constraint:** scaling the App Service plan to B1 was not possible on Azure for Students, so the app waited for the daily quota reset.

## Key links

- Repository: https://github.com/Devops-Leftovers/COM619
- Scrum notes: [Sprint 3 review and retrospective](../../meetings/2026-12-xx.md)
- Evidence index: [Sprint 2](../sprint-2/README.md)
