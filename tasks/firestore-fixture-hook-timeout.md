# Firestore compatibility setup times out on the shared CI Mac

The `beforeAll` hook in `src/__tests__/integration/firestore-compatibility.test.ts`
runs under Vitest's default 10-second hook timeout. Against the live
`fir-simulator-test` project it recovers fixtures (list, clean and seed
collections), which can take longer than that.

Evidence, 2 December 2026:

- TeamCity Integration #62, #63 and #64 (at `7dca7e16`, `8e4e36c0` and `5ccbb616`)
  each failed only this hook: "Hook timed out in 10000ms", with 127 other tests
  passing.
- Jenkins `ts-firebase-simulator/integration` #2 at the same `5ccbb616` passed
  all 127 tests in 4 min 16 s, and #1 at `21189dae` did too.

Jenkins Integration #4 on 3 December also passed all 127 tests at `1b499ea2`,
including real Firebase. A green run does not remove the recorded intermittent
setup failure. No per-phase timing was retained, so the evidence does not
identify whether listing, cleanup or seeding exhausted the budget.

The existing `seedDatabase` writes 16 documents through sequential network
requests: four base documents, six pagination documents, two parent documents
and four child documents. Use the existing `IFirestoreDatabase.batch()` contract
to commit those same documents in one request. Keep the 10-second hook budget.
This removes unnecessary network round trips without adding retries or relaxing
failure detection; it does not prove cleanup can never exhaust the budget.

The reference pattern is the batch-write compatibility scenario in the same
suite and `examples/firestore-batch-write.ts`. No helper, wrapper or public API
is added. Both existing `recoverFirestoreFixtures` callers continue using the
same seeding function. The Jenkins test legs also share the existing library's
lock mechanism to enforce the standing serial-test requirement; Vitest already
uses one worker with file parallelism disabled.

Acceptance: source/tests/examples compile, the reviewed change is pushed to
main, and the Jenkins chain passes with real Firebase and serial test legs.
Local verification passed: `npm run build`,
`npx --no-install tsc -p tsconfig.compile.json --noEmit`, and the five
`real-project.test.ts` fixture-recovery tests, run with one worker and file
parallelism disabled. Independent review found no substantive issues.

Completed and pushed implementation `5fda742e74c5c33748c1ce1d8a582deed8e97246`.
Jenkins Verify #4 passed Compile #5, Build & Unit #5 (139 tests) and
Integration #5 (127 tests, real Firebase), with no failures or skips. The
Firestore suite passed its 32 tests in 48.113 seconds; that is a suite duration,
not an individual hook measurement. Integration held the shared test lock
until 09:04:38 UTC; the unit leg waited and acquired it only afterward.
The maintained operations CLI retained logs under the operations repository's
`tmp/jenkins-pilot-evidence/ts-firebase-simulator/` tree. The durable diagnostic
and batching decision are recorded in `CONTRIBUTING.md`.

Development is complete. This reduces setup latency; historical logs cannot
prove which phase caused the previous intermittent timeouts.
