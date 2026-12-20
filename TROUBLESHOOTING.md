# Troubleshooting

Start with the three checks that solve most problems:

```bash
node --version      # v22, v24 or v26
docker info         # must print server details, not "Cannot connect"
npm run lab -- status   # InvoiceLab answers, and no planted defect is on by mistake
```

## Installation

| Symptom                                             | Cause and fix                                                                                                                 |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm ci` prints `EBADENGINE` or fails               | Node is too old. Install Node 22, 24 or 26 and open a new terminal.                                                           |
| `npx playwright install` hangs or fails             | A company proxy blocks the download. Set `HTTPS_PROXY` (see https://playwright.dev/docs/browsers) or use another network.     |
| Linux: browsers fail to launch, missing libraries   | Run `npx playwright install --with-deps`.                                                                                     |
| Windows: errors about file names that are too long  | Clone into a short path such as `C:\courses`.                                                                                 |
| `git checkout section-1-start` says "detached HEAD" | Normal: a tag is a fixed point in history. Create your own branch from it with `git switch -c my-work` if you want to commit. |

## InvoiceLab

| Symptom                                          | Cause and fix                                                                                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `docker info` says "Cannot connect"              | Docker Desktop is installed but not started. Open it and wait until it reports that it is running.                         |
| Docker Desktop does not start                    | Virtualization is off in the firmware settings of the computer, or WSL 2 is missing on Windows. Docker Desktop says which. |
| Port 4200 or 8080 is already in use              | Stop the other program, or change the port mapping in `app/docker-compose.yml`.                                            |
| The first `npm run app:up` takes several minutes | Normal: Docker downloads the base images and builds the application once.                                                  |
| The login page shows but sign in fails           | The API is still starting. Wait a few seconds, or look at `docker compose -f app/docker-compose.yml logs api`.             |
| Data looks strange after experiments             | `npm run lab -- reset` restores the seed data.                                                                             |

## Tests

| Symptom                                      | Cause and fix                                                                                                  |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `net::ERR_CONNECTION_REFUSED`                | InvoiceLab is not running: `npm run app:up`.                                                                   |
| Tests fail that passed yesterday             | A planted defect may still be on: `npm run lab -- status`, then `npm run lab -- off`.                          |
| A UI defect is on but the page looks healthy | UI defects are read when the page loads. Reload the page.                                                      |
| `strict mode violation`                      | The locator matches several elements. Say which one you mean (filter by row or parent). Do not add `.first()`. |
| No trace in the report                       | Traces are recorded on the first retry only. Locally, add `--trace on`.                                        |
| Visual tests fail on a new machine           | Screenshots depend on the operating system. Create your own baselines, see `tests/e2e/quality/visual.spec.ts`. |

## Claude Code

| Symptom                              | Cause and fix                                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Hooks or MCP servers do nothing      | The folder is not trusted yet. Start `claude` in the repository and accept the trust prompt.               |
| A hook asks before an edit of a spec | Intended: the edit may weaken a test. Read the reason, then decide. The log is `.claude/logs/hooks.jsonl`. |
| An edit under `app/` is refused      | Intended: tests never change the application. Report the defect instead.                                   |
| The Playwright agents look outdated  | Regenerate them after a Playwright update: `npx playwright init-agents --loop=claude --project=chromium`.  |

Still stuck? Ask in the question and answer area of the course, with the command you ran and the full error text.
