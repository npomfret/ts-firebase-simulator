// CI on the estate Jenkins. The shared `snowmonkey` library (operations repository
// npomfret/snowmonkey-proxy-common, jenkins-pilot/library/) owns how legs run:
// one exact revision, an empty workspace per leg, branch polling and a nightly
// scheduled by jenkins-pilot/repositories.json whether or not anything changed. The nightly earns its
// keep here: every dependency is on a caret range, Node comes from the shared
// build Mac, and the integration leg talks to a live Firebase project that can
// change under us, so a run that goes red on an untouched tree names that as
// the cause.
//
// The integration suites run against the real Firebase project
// fir-simulator-test, NOT against the emulators. The emulators want a JVM and
// bind fixed ports (firestore 8080, storage 9199, ui 4000) that concurrent
// builds would contend for on the shared Mac. Run those locally with
// `npm run test:with-emulator`; please do not add a leg that does.
@Library('snowmonkey') _

// The CI account has its own copy of the service account key outside the
// checkout, at the path below. The key is in neither git nor Jenkins's store.
// Rotating the key means updating this CI copy as well as the developer's own.
def realFirebaseKey = '/Users/teamcity/.config/ts-firebase-simulator/service-account-key.json'

// The agent reads no shell profile, so the toolchain is asserted first: it fails
// in seconds and names what is missing.
def toolchain = [name: 'toolchain', command: '''
command -v node >/dev/null 2>&1 || { echo "this agent has no node on PATH" >&2; exit 1; }
node --version
npm --version
''']
// The lockfile is the pinned input: ci fails on a disagreement with package.json
// rather than quietly rewriting it.
def install = [name: 'install', command: 'npm ci']
// npm's debug log stays with the leg's archived evidence instead of outliving
// the build in ~/.npm/_logs.
def npmLogs = ['npm_config_logs_dir={logs}/npm']

snowmonkeyPipeline(legs: [
    // Type-check source, tests and examples and build library bundles; no tests
    // or Firebase access.
    [name: 'Compile', timeoutMinutes: 15, environment: npmLogs, artifacts: ['dist/**'],
     steps: [toolchain, install,
             [name: 'compile', command: 'npx --no-install tsc -p tsconfig.compile.json --noEmit && npm run build']]],
    // Typecheck, bundle and the in-memory unit suite. Talks to nothing outside
    // the checkout, so it cannot go red for a reason that is not ours. The bundle
    // is kept to look inside when a consumer reports a broken build.
    // Both test legs share a lock so Jenkins follows the project's serial-test rule.
    [name: 'Build & Unit', timeoutMinutes: 15, environment: npmLogs, junit: 'test-reports/unit.xml',
     locks: ['ts-firebase-simulator-tests'],
     artifacts: ['test-reports/unit.xml', 'dist/**'],
     steps: [toolchain, install,
             [name: 'typecheck', command: 'npm run build:check'],
             [name: 'bundle', command: 'npx tsup'],
             [name: 'unit', command: 'npx vitest run src/__tests__/unit ' +
                 '--reporter=default --reporter=junit --outputFile.junit=test-reports/unit.xml']]],
    // The compatibility suites against the real Firebase project
    // fir-simulator-test: every assertion is made against the stub and against
    // live Firestore, Storage and Auth (the project's pool and its tenants
    // tenant-1 and tenant-2), so a divergence between them fails here. The Auth
    // suite deletes every account in those pools before each test. Signed URLs
    // are covered here and cannot be on the emulator, which has no key to sign
    // with. FIREBASE_STORAGE_BUCKET is left unset deliberately: the suite derives
    // fir-simulator-test.firebasestorage.app from the key's project id.
    //
    // Firestore and Storage take about a minute against live Firebase, and Auth
    // about 3.5 minutes more (measured locally, 6 November 2026); the margin is
    // for a slow day on the API rather than for the suite growing fourfold.
    [name: 'Integration', timeoutMinutes: 20, junit: 'test-reports/integration.xml',
     locks: ['ts-firebase-simulator-tests'],
     artifacts: ['test-reports/integration.xml'],
     environment: npmLogs + ['GOOGLE_APPLICATION_CREDENTIALS=' + realFirebaseKey],
     steps: [
         // Without this the leg is worse than useless. isRealFirebaseAvailable()
         // is a file-existence check, so a missing key does not fail the suite:
         // it silently drops the real leg, runs the stub against itself, and
         // reports a green build that proved nothing. Fail loudly here instead.
         [name: 'credentials', command: '''
test -f "$GOOGLE_APPLICATION_CREDENTIALS" || {
  echo "No service account at $GOOGLE_APPLICATION_CREDENTIALS - the real Firebase leg would have been skipped silently" >&2
  exit 1
}
echo "Service account present; the real leg will run."
'''],
         toolchain, install,
         // The suite's console prints the test modes and HTTP statuses, never
         // the key, the access token or the web API key.
         [name: 'integration', command: 'npx vitest run src/__tests__/integration ' +
             '--reporter=default --reporter=junit --outputFile.junit=test-reports/integration.xml']]],
])
