<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Browser verification (Playwright CLI)

Use the version-controlled `playwright-cli` skill: `.claude/skills/playwright-cli/` for Claude Code, `.agents/skills/playwright-cli/` for Codex and other agents (identical copies; read `SKILL.md` for commands). Run it as `pnpm exec playwright-cli`, never a global install, and add no dependencies. Config is in `.playwright/cli.config.json`. Sessions are headless by default; do not pass `--headed`.

To refresh the skill copies after upgrading `@playwright/cli`, run `pnpm exec playwright-cli install --skills=claude` and `--skills=agents`, then review the diff.

**Environment**

- The app runs in the Docker Sandbox (SBX) via `pnpm dev` on <http://localhost:3000>. Check it responds (`curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`) before testing. If it isn't running, start it or ask; don't guess.
- Don't bypass sandbox or network permissions. If a request is blocked, report it and follow the guidance in the 403 response.
- Browser output goes to `.playwright-cli/`, which is gitignored because it can contain credentials. Never commit it.

**When to verify**

Any change that affects UI, routing, forms, auth, or rendered data needs browser verification before the task is done. Pure refactors, types, and docs don't.

1. Open the affected pages and run the affected user flows, not just the homepage.
2. Inspect the accessibility snapshot (`snapshot`, `find`) and a screenshot where layout matters.
3. Check `console error` and `requests` for console errors and failed (4xx/5xx) requests.
4. After fixing anything, re-verify the same flows.
5. Close the session (`pnpm exec playwright-cli close`) when finished, including after failures.

**Rules**

- Use refs from a fresh snapshot, or role locators such as `getByRole('button', { name: '…' })`. Refs go stale after navigation.
- Don't submit auth forms, use production accounts, or create, change, or delete data unless the user authorizes it. Say which account or data you used.
- Never claim browser verification passed unless you ran it. If you couldn't (server down, blocked, not applicable), say so and why.
- Report what you checked, what passed, and any issues found. Don't fix unrelated issues you discover; list them.
- Exploratory CLI runs are not permanent tests. Add test files only when asked.
