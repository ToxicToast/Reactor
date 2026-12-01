import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOAuthTokenStore,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  TikTokAccountFactory,
  type TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import {
  createTestContext,
  FakeTikTokAuthClient,
  InMemoryTikTokAccountRepository,
} from '../testing/index.js';
import { CompleteTikTokAuthorizationUseCase } from './complete-tiktok-authorization.usecase.js';
import { DisconnectTikTokAccountUseCase } from './disconnect-tiktok-account.usecase.js';

const INPUT = {
  code: 'code-1',
  redirect_uri: 'https://api.thoraxia.de/admin/tiktok/callback',
};

describe('TikTok authorization', () => {
  let auth: FakeTikTokAuthClient;
  let accounts: InMemoryTikTokAccountRepository;
  let tokens: InMemoryOAuthTokenStore<TikTokAccountId>;
  let complete: CompleteTikTokAuthorizationUseCase;
  let disconnect: DisconnectTikTokAccountUseCase;

  beforeEach(() => {
    const factory = new TikTokAccountFactory(createTestContext());
    auth = new FakeTikTokAuthClient();
    accounts = new InMemoryTikTokAccountRepository();
    tokens = new InMemoryOAuthTokenStore<TikTokAccountId>();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    complete = new CompleteTikTokAuthorizationUseCase(
      factory,
      accounts,
      persistence,
      auth,
      tokens,
    );
    disconnect = new DisconnectTikTokAccountUseCase(
      factory,
      accounts,
      persistence,
      tokens,
    );
  });

  it('connects the account and stores token and refresh token', async () => {
    const result = await complete.execute(INPUT);

    expect(result.isSuccess).toBe(true);
    expect(result.value).toMatchObject({
      open_id: auth.authorization.profile.open_id,
      username: 'toxictoast',
      connected: true,
    });
    expect(tokens.items.get(result.value.id)).toEqual(auth.authorization.token);
  });

  it('refuses a login without all permissions', async () => {
    auth.authorization = {
      ...auth.authorization,
      token: { ...auth.authorization.token, scopes: ['user.info.basic'] },
    };

    const result = await complete.execute(INPUT);

    expect(result.isFailure).toBe(true);
    expect(result.error.message).toContain('video.list');
    expect(tokens.items.size).toBe(0);
  });

  it('reconnects the same account instead of creating a second one', async () => {
    const first = await complete.execute(INPUT);
    const second = await complete.execute(INPUT);

    expect(second.value.id).toBe(first.value.id);
    expect(accounts.items.size).toBe(1);
  });

  it('disconnects and forgets the token', async () => {
    const connected = await complete.execute(INPUT);

    const result = await disconnect.execute({ id: connected.value.id });

    expect(result.value.connected).toBe(false);
    expect(tokens.items.size).toBe(0);
  });
});
