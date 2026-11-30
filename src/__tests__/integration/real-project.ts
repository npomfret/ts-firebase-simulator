/** The dedicated project and bucket authorised for destructive compatibility tests. */
export function validateRealProject(projectId: unknown, bucket?: string): string {
    if (projectId !== 'fir-simulator-test') {
        throw new Error('Real Firebase compatibility tests require project fir-simulator-test');
    }
    const expectedBucket = 'fir-simulator-test.firebasestorage.app';
    if (bucket !== undefined && bucket !== expectedBucket) {
        throw new Error(`Real Firebase compatibility tests require bucket ${expectedBucket}`);
    }
    return projectId;
}

interface AccountPool {
    listUsers(limit: number): Promise<{ users: { uid: string; }[]; }>;
    deleteUsers(uids: string[]): Promise<{ failureCount: number; errors: { error: unknown; }[]; }>;
}

/** The dedicated project's pools belong exclusively to this suite. */
export async function clearAccounts(pools: readonly AccountPool[]): Promise<void> {
    const results = await Promise.allSettled(pools.map(async (pool) => {
        for (;;) {
            const { users } = await pool.listUsers(1000);
            if (!users.length) return;
            const result = await pool.deleteUsers(users.map((user) => user.uid));
            if (result.failureCount) throw new AggregateError(result.errors.map((entry) => entry.error), 'Deleting test accounts failed');
        }
    }));
    const failures = results.flatMap((result) => result.status === 'rejected' ? [result.reason] : []);
    if (failures.length) throw new AggregateError(failures, 'Clearing test account pools failed');
}

/** Recover the exclusively owned Firestore test namespace before seeding. */
export async function recoverFirestoreFixtures(
    listCollections: () => Promise<readonly string[]>,
    clean: (names: string[]) => Promise<void>,
    seed: () => Promise<void>,
): Promise<void> {
    const names = await listCollections();
    await clean(names.filter((name) => name === 'firebase-simulator-test' || name.startsWith('firebase-simulator-test-')));
    await seed();
}

export async function clearStorageFiles(bucket: { getFiles(options: { prefix: string; }): Promise<[{ delete(): Promise<unknown>; }[], ...unknown[]]>; }, prefix: string): Promise<void> {
    const [files] = await bucket.getFiles({ prefix });
    const deletions = await Promise.allSettled(files.map((file) => file.delete()));
    const failures = deletions.flatMap((result) => result.status === 'rejected' ? [result.reason] : []);
    if (failures.length) throw new AggregateError(failures, 'Storage file cleanup failed');
}
