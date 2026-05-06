---
name: express-api-quality-guard
description: Use when editing or reviewing an Express API project to preserve route validation, error handling, tests, lint/typecheck checks, and small safe diffs before finalizing changes.
---

# Express API Quality Guard

Use this skill for Express API changes, especially routes, middleware, validation, service logic, and API tests.

## Workflow

1. Inspect the requested change and identify affected route, service, validation, and test files.
2. Read existing project patterns before editing.
3. Keep the diff small; do not perform unrelated refactors.
4. Preserve existing error response format and status code conventions.
5. Add or update focused tests for changed behavior.
6. Run the relevant checks before final response.
7. Report changed files, checks run, and any residual risk.

## Required Checks

Prefer the repo's package scripts. If a script is missing, say so instead of inventing commands.

```bash
npm run lint --if-present
npm run typecheck --if-present
npm test -- --runInBand
```

For a quick script-driven check, run:

```bash
bash examples/codex-skills/express-api-quality-guard/scripts/quality-check.sh
```

## Review Checklist

- Request input is validated at the boundary.
- Auth and authorization behavior is unchanged unless explicitly requested.
- Async errors use the project's existing error handling pattern.
- Response bodies and status codes remain backward compatible.
- Tests cover the new or changed behavior, not just implementation details.
- No secrets, stack traces, or internal errors leak in API responses.

## When Blocked

If checks cannot run, report:

- Which command failed or was unavailable.
- Whether the blocker is environment, dependency, or test failure.
- The smallest next step to unblock verification.

## References

For a compact checklist of Express patterns, read `references/express-api-checklist.md` when the task touches route behavior, validation, auth, or error handling.

