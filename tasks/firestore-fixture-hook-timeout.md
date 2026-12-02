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

The suite passes when the API is quick and fails when the fixture recovery is
slow, so a red run says nothing about the code. Decide the hook's budget from a
measured recovery time and set it on the hook, with the measurement recorded
beside it (agent-standards: raise a timeout only on measured evidence), or make
recovery cheaper.
