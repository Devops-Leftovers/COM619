# Sprint 1 Evidence (23 October – 1 November 2026)

Screenshots showing the DevOps practices used in Sprint 1, in the order they happened.

| # | File | What it shows | Brief requirement |
|---|---|---|---|
| 01 | `01-sprint-1-milestone.png` | Sprint 1 milestone: issues with labels, assignees and 44% progress | Project management, feature list |
| 02 | `02(A-D)-prototype-style-guide.png` | Figma Make prototype style guide: colours, typography, components | Design and style guide |
| 03 | `03-ci-first-green-run.png` | First successful GitHub Actions run: restore, format check, build, test, coverage | Continuous Integration, linting, testing, code coverage |
| 04 | `04-pr-reviewed-and-approved.png` | PR #5 reviewed and approved by both teammates, with CI checks passing and linked issues | Code review, tested pull requests |
| 05 | `05-azure-app-insights-overview.png` | Application Insights for the live API: failed requests, response time, request count, availability | Monitoring and logging |
| 06 | `06-deploy-failed-oidc-error.png` | First deployment failed: Azure rejected the GitHub OIDC login (AADSTS700213, subject mismatch) | Troubleshooting (reflection) |
| 07 | `07-deploy-pipeline-green.png` | Fixed pipeline: build/test job passes, then deploy job runs and succeeds | Continuous Delivery/Deployment |
| 08 | `08-live-health-endpoint.png` | Live API on Azure returning `Healthy` from `/health` | Deployed application, monitoring |
| 09 | `09-kanban-board-initial-setup.png` | GitHub Projects Kanban board just after setup | Project management (Kanban) |
| 10 | `10-kanban-board-progress-2026-10-29.png` | Kanban board on 29 October: 4 done, 1 in progress | Project management, sprint progress |
| 11 | `11-pull-requests-merged.png` | Merged pull requests from all team members, with approvals and passing checks | Version control, code reviews, teamwork |
| 12 | `12-branches-before-cleanup.png` | Branch overview showing feature/docs branches and how far each is behind/ahead of `develop` | Git workflow (branching) |
| 13 | `13-issues-closed-sprint-1.png` | Issues closed automatically through linked pull requests | Traceability: issue → branch → PR → merge |

## Key links

- Live API health check: https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net/health
- Repository: https://github.com/Devops-Leftovers/COM619
- Scrum notes: [`docs/meetings/`](../../meetings/)
