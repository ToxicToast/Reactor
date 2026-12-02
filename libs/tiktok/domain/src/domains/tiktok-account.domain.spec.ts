import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import type { TikTokAccountData } from '../data/index.js';
import { TikTokAccountFactory } from '../factories/index.js';
import type { TikTokAccountDomain } from './tiktok-account.domain.js';

let now = new Date('2026-12-01T12:00:00Z');

const ctx = createFixedTestContext('account-1', () => now);

const VALID: TikTokAccountData = {
  open_id: ' 723f24d7-e717-40f8-a2b6-cb8464cd23b4 ',
  username: ' toxictoast ',
  scopes: ['user.info.basic', 'video.list', 'user.info.basic'],
};

const READ_SCOPES = ['user.info.basic', 'video.list'];

describe('TikTokAccountDomain', () => {
  const factory = new TikTokAccountFactory(ctx);

  const createAccount = (): TikTokAccountDomain => {
    const result = factory.createDomain(VALID);
    if (result.isFailure) {
      throw result.error;
    }
    result.value.toEvents();
    return result.value;
  };

  beforeEach(() => {
    now = new Date('2026-12-01T12:00:00Z');
  });

  it('creates a connected account with normalized data and a connected event', () => {
    const result = factory.createDomain(VALID);

    expect(result.isSuccess).toBe(true);
    expect(result.value.toAnemic()).toMatchObject({
      open_id: '723f24d7-e717-40f8-a2b6-cb8464cd23b4',
      username: 'toxictoast',
      scopes: ['user.info.basic', 'video.list'],
      connected: true,
    });
    expect(result.value.toEvents().map((event) => event.event_name)).toEqual([
      'connected',
    ]);
  });

  it.each([[{ open_id: '   ' }], [{ username: '   ' }]])(
    'refuses %p',
    (override) => {
      const result = factory.createDomain({ ...VALID, ...override });

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('VALIDATION');
    },
  );

  it('refuses to reconnect with another account', () => {
    const account = createAccount();

    const result = account.reconnect({ ...VALID, open_id: 'another-open-id' });

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('CONFLICT');
  });

  it('takes over a new username on reconnect', () => {
    const account = createAccount();
    now = new Date('2026-12-01T13:00:00Z');

    const result = account.reconnect({ ...VALID, username: 'stream.toast' });

    expect(result.isSuccess).toBe(true);
    expect(account.toAnemic()).toMatchObject({
      username: 'stream.toast',
      updated_at: now,
    });
  });

  it('reconnects with new scopes after a revoke', () => {
    const account = createAccount();
    account.revoke();
    account.toEvents();

    const result = account.reconnect({
      ...VALID,
      scopes: ['user.info.basic'],
    });

    expect(result.isSuccess).toBe(true);
    expect(account.isConnected).toBe(true);
    expect(account.missingScopes(READ_SCOPES)).toEqual(['video.list']);
    expect(account.toEvents().map((event) => event.event_name)).toEqual([
      'connected',
    ]);
  });

  it('refuses to disconnect twice', () => {
    const account = createAccount();
    account.disconnect();
    account.toEvents();

    const result = account.disconnect();

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('CONFLICT');
  });
});
