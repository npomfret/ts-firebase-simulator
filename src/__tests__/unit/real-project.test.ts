import { describe, expect, it } from 'vitest';
import { clearAccounts, clearStorageFiles, recoverFirestoreFixtures, validateRealProject } from '../integration/real-project';

describe('real Firebase test project guard', () => {
    it('accepts only the dedicated project and bucket', () => {
        expect(validateRealProject('fir-simulator-test', 'fir-simulator-test.firebasestorage.app')).toBe('fir-simulator-test');
        expect(() => validateRealProject('production')).toThrow('require project fir-simulator-test');
        expect(() => validateRealProject(undefined)).toThrow('require project fir-simulator-test');
        expect(() => validateRealProject('fir-simulator-test', 'other.appspot.com')).toThrow('require bucket');
    });
});

describe('interrupted fixture recovery', () => {
    it('cleans owned collections and reseeds even when part of the old seed remains', async () => {
        const collections = ['firebase-simulator-test', 'firebase-simulator-test-123-listeners', 'unrelated'];
        const events: string[] = [];
        await recoverFirestoreFixtures(async () => collections, async (names) => { events.push(...names); }, async () => { events.push('seed'); });
        expect(events).toEqual(['firebase-simulator-test', 'firebase-simulator-test-123-listeners', 'seed']);
    });

    it('does not seed when cleanup fails', async () => {
        let seeded = false;
        await expect(recoverFirestoreFixtures(async () => ['firebase-simulator-test'], async () => { throw new Error('cleanup failed'); }, async () => { seeded = true; })).rejects.toThrow('cleanup failed');
        expect(seeded).toBe(false);
    });

    it('reports deletion failures while attempting all listed Storage files', async () => {
        let deleted = false;
        const bucket = { getFiles: async ({ prefix }: { prefix: string; }): Promise<[{ delete(): Promise<unknown>; }[]]> => {
            expect(prefix).toBe('compatibility-test-');
            return [[{ delete: async () => { throw new Error('denied'); } }, { delete: async () => { deleted = true; } }]];
        } };
        await expect(clearStorageFiles(bucket, 'compatibility-test-')).rejects.toThrow('Storage file cleanup failed');
        expect(deleted).toBe(true);
    });
});

describe('dedicated account pool cleanup', () => {
    it('continues through pages and reports failures without skipping other pools', async () => {
        const users = ['one', 'two'];
        const pool = {
            listUsers: async () => ({ users: users.slice(0, 1).map((uid) => ({ uid })) }),
            deleteUsers: async (uids: string[]) => { users.splice(users.indexOf(uids[0]), 1); return { failureCount: 0, errors: [] }; },
        };
        const failure = new Error('delete failed');
        const broken = {
            listUsers: async () => ({ users: [{ uid: 'other' }] }),
            deleteUsers: async () => ({ failureCount: 1, errors: [{ error: failure }] }),
        };
        await expect(clearAccounts([broken, pool])).rejects.toThrow('Clearing test account pools failed');
        expect(users).toEqual([]);
    });
});
