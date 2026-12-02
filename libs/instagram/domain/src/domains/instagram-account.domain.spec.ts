import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import type { InstagramAccountData } from '../data/index.js';
import { InstagramAccountFactory } from '../factories/index.js';
import type { InstagramAccountDomain } from './instagram-account.domain.js';

let now = new Date('2026-11-29T12:00:00Z');

const ctx = createFixedTestContext('account-1', () => now);

const VALID: InstagramAccountData = {
  instagram_id: ' 17841405822304914 ',
  username: ' toxictoastttv ',
  page_id: ' 134895793791914 ',
  scopes: ['instagram_basic', 'instagram_manage_insights', 'instagram_basic'],
};

const READ_SCOPES = ['instagram_basic', 'instagram_manage_insights'];

describe('InstagramAccountDomain', () => {
  const factory = new InstagramAccountFactory(ctx);

  const createAccount = (): InstagramAccountDomain => {
    const result = factory.createDomain(VALID);
    if (result.isFailure) {
      throw result.error;
    }
    result.value.toEvents();
    return result.value;
  };

  beforeEach(() => {
    now = new Date('2026-11-29T12:00:00Z');
  });

  it('creates a connected account with normalized data and a connected event', () => {
    const result = factory.createDomain(VALID);

    expect(result.isSuccess).toBe(true);
    expect(result.value.toAnemic()).toMatchObject({
      instagram_id: '17841405822304914',
      username: 'toxictoastttv',
      page_id: '134895793791914',
      scopes: ['instagram_basic', 'instagram_manage_insights'],
      connected: true,
    });
    expect(result.value.toEvents().map((event) => event.event_name)).toEqual([
      'connected',
    ]);
  });

  it.each([
    [{ instagram_id: 'abc' }],
    [{ page_id: 'page-1' }],
    [{ username: '   ' }],
  ])('refuses %p', (override) => {
    const result = factory.createDomain({ ...VALID, ...override });

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('VALIDATION');
  });

  it('refuses to reconnect with another account', () => {
    const account = createAccount();

    const result = account.reconnect({
      ...VALID,
      instagram_id: '17841400000000000',
    });

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('CONFLICT');
  });

  it('takes over a new username and page on reconnect', () => {
    const account = createAccount();
    now = new Date('2026-11-29T13:00:00Z');

    const result = account.reconnect({
      ...VALID,
      username: 'toxictoast',
      page_id: '999',
    });

    expect(result.isSuccess).toBe(true);
    expect(account.toAnemic()).toMatchObject({
      username: 'toxictoast',
      page_id: '999',
      updated_at: now,
    });
  });

  it('reconnects with new scopes after a revoke', () => {
    const account = createAccount();
    account.revoke();
    account.toEvents();

    const result = account.reconnect({
      ...VALID,
      scopes: ['instagram_content_publish'],
    });

    expect(result.isSuccess).toBe(true);
    expect(account.isConnected).toBe(true);
    expect(account.missingScopes(READ_SCOPES)).toEqual(READ_SCOPES);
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
