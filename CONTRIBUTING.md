# Contributing / Running Integration Tests

This document covers how to set up and run the integration tests for this package. These tests verify that the stub implementations behave identically to real Firebase services.

## Test Modes

Integration tests run against three implementations in sequence:

| Mode | Description | Requirements |
|------|-------------|--------------|
| **Stub** | In-memory implementation | None (always runs) |
| **Emulator** | Firebase Local Emulator Suite | Firebase CLI + Java JDK 11+ |
| **Real** | Production Firebase | Service account key |

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **Firebase CLI**: `npm install -g firebase-tools`
- **Java JDK** >= 11 (for Firestore emulator)
- **gcloud CLI** (optional, for IAM setup): https://cloud.google.com/sdk/docs/install

## Setup

### 1. Create a Firebase Project

Create a new Firebase project (or use an existing one) at https://console.firebase.google.com

### 2. Enable Required Services

In the Firebase Console:
- **Firestore Database**: Firestore > Create Database
- **Storage**: Storage > Get Started

### 3. Download Service Account Key

1. Firebase Console > Project Settings > Service Accounts
2. Click "Generate New Private Key"
3. Save the file as `service-account-key.json` in this package's root directory

The service account file is gitignored and should never be committed.

### 4. Grant Required Permissions

The service account needs the **Cloud Datastore Index Admin** role to deploy indexes.

Via gcloud CLI:
```bash
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:YOUR_SERVICE_ACCOUNT_EMAIL" \
  --role="roles/datastore.indexAdmin"
```

Or via the [Google Cloud Console IAM page](https://console.cloud.google.com/iam-admin/iam):
1. Find your service account (e.g., `firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com`)
2. Click the pencil icon to edit
3. Add the role "Cloud Datastore Index Admin"
4. Save

### 5. Configure Storage Bucket (if needed)

By default, the tests use `{project-id}.firebasestorage.app`. If your bucket has a different name:

```bash
export FIREBASE_STORAGE_BUCKET=my-project.appspot.com
```

### 6. Deploy Firestore Indexes

Some integration tests require composite indexes:

```bash
npm run indexes:deploy
```

Index creation is asynchronous and may take a few minutes to complete.

The required indexes are defined in [`firestore.indexes.json`](firestore.indexes.json).

### 7. Run Tests

```bash
# Run integration tests (stub + real Firebase if service account exists)
npm run test:integration

# Run with Firebase emulator (stub + emulator + real if service account exists)
npm run test:with-emulator
```

## Running with the Emulator

To run integration tests against the Firebase Local Emulator Suite:

### Quick Start

```bash
# Start emulators and run tests (recommended)
npm run test:with-emulator
```

This command:
1. Starts the Auth, Firestore and Storage emulators
2. Sets the required environment variables automatically
3. Runs integration tests against all available modes
4. Shuts down emulators when tests complete

### Manual Emulator Mode

If you prefer to manage the emulator separately:

```bash
# Terminal 1: Start emulators
npm run emulators:start

# Terminal 2: Run tests (will detect running emulator)
npm run test:integration
```

### Emulator Configuration

The emulators are configured in `firebase.json`:

| Emulator | Port | Environment Variable |
|----------|------|---------------------|
| Firestore | 8080 | `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` |
| Storage | 9199 | `FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199` |
| Auth | 9099 | `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` |
| UI | 4000 | http://localhost:4000 |

### Cloud Tasks Note

Cloud Tasks does **not** have an official Firebase emulator. When running in emulator mode:
- Firestore and Storage tests run against the emulator
- Cloud Tasks tests continue to use the stub implementation

### Auth Note

Auth tests run against the stub, and then against either the emulator or real Firebase, never both. The Admin SDK sends every app's Auth calls to the emulator while `FIREBASE_AUTH_EMULATOR_HOST` is set, so `npm run test:with-emulator` runs the emulator's mode and `npm run test:integration` the real one. The tests assert real Firebase's behaviour, and say where the emulator differs.

The emulators run as the project `demo-test-project`, so the Admin SDK and the REST client reach the same accounts. The tests turn on its email enumeration protection, and use the tenants `tenant-a` and `tenant-b`, which the emulator creates on first use.

The real mode owns the whole dedicated `fir-simulator-test` project and deletes every account in the project and its two test tenants before each test and after the suite. Firestore collections named `firebase-simulator-test` or beginning `firebase-simulator-test-`, and Storage objects beginning `compatibility-test-`, belong to the suite. Startup removes abandoned fixtures and reseeds Firestore; teardown removes current fixtures. A forcibly terminated run cannot perform teardown, but the next run recovers those namespaces. Never use this project for other data. The [Jenkinsfile](Jenkinsfile) serializes both test legs with the `ts-firebase-simulator-tests` lock; do not run real mode locally while another run is active. The project needs Identity Platform multi-tenancy, two tenants named `tenant-1` and `tenant-2`, Email/Password enabled in both tenants and in the project's own pool, and a web app whose API key the tests read with the service account. See [docs/identity-platform-multi-tenancy-setup.md](docs/identity-platform-multi-tenancy-setup.md). Its tests have a 20 s limit, for real Firebase's latency.

## Commands

| Command | Description |
|---------|-------------|
| `npm run test` | Run all tests |
| `npm run test:unit` | Run unit tests only (no Firebase connection needed) |
| `npm run test:integration` | Run integration tests (stub + real if configured) |
| `npm run test:with-emulator` | Run integration tests with emulators (stub + emulator + real) |
| `npm run emulators:start` | Start Firebase emulators manually |
| `npm run indexes:deploy` | Deploy Firestore indexes |
| `npm run test:wipe-data` | Delete all test data from Firestore (to re-seed) |
| `npm run build` | Build the package |

## Troubleshooting

### "The caller does not have permission" when deploying indexes

Make sure the service account has the "Cloud Datastore Index Admin" role. See step 4 above.

### "FAILED_PRECONDITION" errors in tests

This usually means an index hasn't been created yet. Run `npm run indexes:deploy` and wait a few minutes for indexes to build.

### Firestore fixture setup times out

Every Firestore integration run recovers its owned fixture collections and reseeds them. The 16 seed documents are committed in one batch to avoid sequential network round trips within the setup hook's 10-second budget. Earlier CI runs intermittently exhausted that budget; a green rerun alone does not establish the cause. If it recurs, measure collection listing, cleanup and seeding separately before changing the hook timeout.

## Configuration Reference

| Setting | Environment Variable | File Alternative |
|---------|---------------------|------------------|
| Service Account | `GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json` | Place `service-account-key.json` at package root |
| Storage Bucket | `FIREBASE_STORAGE_BUCKET=my-project.appspot.com` | Defaults to `{project-id}.firebasestorage.app` |

## Service Account Roles

| Role | Purpose |
|------|---------|
| Firebase Admin SDK Administrator Service Agent | Default role (included with service account) |
| Cloud Datastore Index Admin | Required to deploy Firestore indexes |
