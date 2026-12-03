# Firestore compatibility setup times out on the shared CI Mac

The `beforeAll` hook in `src/__tests__/integration/firestore-compatibility.test.ts`
(line 130) runs under Vitest's default 10-second hook timeout. Against the live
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
parallelism disabled. Independent review found no substantive issues. Real
Firebase CI and confirmation of serialized test legs are pending.
