# ts-firebase-simulator

This published TypeScript package supplies in-memory Firebase stubs and real
client adapters; see [README](README.md) and [API](docs/api.md).

- Treat exported names, types and behaviour as a consumer contract; report
  breaking changes. Keep the compiling `examples/` aligned with the API.
- Stubs should match real services. See [integration test setup](CONTRIBUTING.md)
  for the stub, emulator and real Firebase modes and destructive-test precautions.
- Publishing is forbidden by project rules. Release scripts run `npm publish`;
  see [release process](RELEASING.md).

## Canonical Commands

- Build and typecheck: `npm run build`
- Unit tests: `npm run test:unit`
- Integration tests against the emulator: `npm run test:with-emulator`
- Integration tests (stub, plus real Firebase if a service account exists): `npm run test:integration`
- Format check: `npm run format:check`; format: `npm run format`
- Build status on [Jenkins](docs/troubleshooting.md#jenkins) via `python3 scripts/jenkins.py status`

<!-- agent-standards:begin -->
## Operating contract

*Managed by `npomfret/agent-standards`.*

- Load applicable skills before the decisions they govern, including code-quality guidance before editing. Use `deployment` for releases, planned service interruptions, backups and restores. Reassess as work changes.
- Deliver the request with necessary callers, tests and migrations. Read the project runbook before choosing commands (`docs/troubleshooting.md` for failures and logs). Verify commands and APIs at source. Base special failure handling on evidence. For ambiguity, proceed with the most plausible interpretation and report material assumptions.
- Read similar code, tests and helpers. Follow existing patterns unless shared standards take precedence. Explain departures in review and handoff.
- Search relevant workspaces and shared packages by purpose and name. Check callers and expand the search when ownership is unclear. Reuse or extend existing mechanisms. Duplicating one requires prior user agreement and a recorded reason backed by source. For broad work, record an inventory before editing and verify full coverage.
- Track substantial work in a committed `tasks/` file. Raise only valuable follow-ups and ask before recording them. Standing repair instructions already authorise planning.
- Validate required data at system boundaries before effects. Producers and callers guarantee it internally. Define optional cases explicitly. Allow defaults and recovery only by contract. Reject hidden failures, fabricated success and unchecked casts. Trace violations and fix those in scope.
- For each independent required-data violation encountered, record a repair task without asking. In read-only plans include the repair plan and identify the task to record.
- Construct dependencies at the entry point and inject them. No globals, singletons or hidden construction. Use immutable values by default. Use structured logs with fixed labels and preserve causes and stacks.
- Keep secrets in iCloud Drive via gitignored `secrets/` links. Never expose them in source, arguments, output, logs or Git. Configure only through explicit files, never environment, dotenv or ambient login.
- Run commands yourself unless they need user login, passwords, sudo, a device or installation. Reuse scripts. Put complex, reusable or consequential shell in `tmp/ad-hoc-scripts/`. Give the user one short command or `! tmp/ad-hoc-scripts/<purpose>.sh`. Read bounded excerpts of long output saved in `tmp/logs/`.
- Run relevant tests, builds and type checks. Use CI for full suites when available. Load, stress, performance and CPU-saturating tests require explicit authorisation. No test sleeps. Raise limits only with timings and rationale recorded beside the operation.
- Block only substantive failures. Formatting never blocks. No test or lint hooks. Autoformat changed files only.
- Significant work (behaviour, refactors, tests, configuration or tooling) requires independent review before commit. Use `review-changes` to spawn a project reviewer or `change-reviewer`. Require every reviewer to check coverage, reuse, patterns and data contracts independently. Resolve findings and report the reviewer and verdict.
- Keep repositories private and the shared checkout on its default branch. Isolate work as needed. Preserve others’ changes, including across stashes. Stage only yours.
- Load `git-delivery` before updating or landing. For updates use `git pull --rebase --autostash` and resolve both conflict stages. Commit verified, reviewed work, land with `git merge --ff-only` and push only to the remote default branch without asking. Confirm delivery and remove task branches and worktrees. Force-push permitted, prefer `--force-with-lease`.
- Read `docs/ci.md` for CI. Load only `ci-builds` for status, failures and build operations. Load `ci` only when editing pipeline configuration.

- Be concise. Explain the problem, recommend the best technical solution first regardless of cost, and summarise trade-offs.
- Challenge questionable assumptions with evidence. Explain decisions before asking one question at a time with bullet options. Answer informational questions and act on requests.
- Fail fast with the cause. Keep one implementation, migrate callers and remove superseded code without compatibility shims.
- Report decisions, verification evidence, uncertainty, blockers, blind spots and residual risk.
In Codex, use native skills and specialists for equivalent Claude invocations; referenced `.claude/` files remain canonical project knowledge.

*Edit shared agent skills and standards at their source in [agent-standards](https://github.com/npomfret/agent-standards).*
<!-- agent-standards:end -->
