# Firebase Simulator

TypeScript interfaces, in-memory stubs and real-client adapters for Firestore,
Cloud Storage, Cloud Tasks and Auth. Use the stubs to test without a Firebase
connection; use the adapters with the same interfaces in production.

```bash
npm install ts-firebase-simulator
```

```typescript
import { StubFirestoreDatabase, Timestamp } from 'ts-firebase-simulator';

const db = new StubFirestoreDatabase();
await db.collection('users').doc('user-1').set({
    name: 'Alice',
    createdAt: Timestamp.now(),
});
const snapshot = await db.collection('users').doc('user-1').get();
console.log(snapshot.data());
db.clear();
```

See the [API and stub behaviour](https://github.com/npomfret/ts-firebase-simulator/blob/main/docs/api.md),
[examples](https://github.com/npomfret/ts-firebase-simulator/tree/main/examples), and
[integration test setup](https://github.com/npomfret/ts-firebase-simulator/blob/main/CONTRIBUTING.md).

MIT licensed.
