# Guidance audit

The README mixed the entry point with a long API reference, and AGENTS repeated
package details and permitted publishing despite the project's Codex rule.
Keep a concise human entry point, retain the reference in `docs/api.md`, and
keep agent-specific constraints and commands discoverable in AGENTS.

Inventory: root README, AGENTS and CLAUDE, `examples/README.md`,
`docs/identity-platform-multi-tenancy-setup.md`, CONTRIBUTING and RELEASING;
the latter documents retain domain-specific setup and release procedures.
CLAUDE contains only an AGENTS import and is managed by the fleet sync.

TeamCity's Compile and Build & Unit legs compile and test in memory; its
Integration leg runs the existing real Firebase compatibility suite. The
Cloud Tasks compatibility suite uses a stub. No Docker service is required by
these tests. The 22:00 Europe/London schedule remains unchanged.

The dedicated real Firebase project is exclusively owned by the compatibility
suite, with TeamCity serializing runs. Real clients reject the wrong project
and Storage bucket. Auth purges all three dedicated pools before tests and on
suite teardown; Firestore cleans fixed and listener fixtures at teardown;
Storage reports cleanup failures. Local real runs must not overlap CI.
Configuration migration is tracked separately in `firebase-test-configuration.md`.

Verification: `git diff --check`; compare the moved API reference with its
original content; `npm run build:check`; offline guard and account-cleanup unit
tests; independent review; repair pushed as `805a8fb`. TeamCity Integration
build 5962 tested that revision against the dedicated Firebase project: four
files and 127 tests passed, matching the JUnit report's four suites and 127
tests. The suite's cleanup hooks fail the run if fixture cleanup fails; the
build passed, although it does not emit a separate cleanup-success receipt.
