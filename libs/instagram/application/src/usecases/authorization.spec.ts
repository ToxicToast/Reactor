import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOAuthTokenStore,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  InstagramAccountFactory,
  type InstagramAccountId,
} from '@toxictoast/instagram-domain';
import {
  createTestContext,
  FakeInstagramAuthClient,
  InMemoryInstagramAccountRepository,
} from '../testing/index.js';
import { CompleteInstagramAuthorizationUseCase } from './complete-instagram-authorization.usecase.js';
import { DisconnectInstagramAccountUseCase } from './disconnect-instagram-account.usecase.js';

const INPUT = {
  code: 'code-1',
  redirect_uri: 'https://api.thoraxia.de/admin/instagram/callback',
};

describe('Instagram authorization', () => {
  let auth: FakeInstagramAuthClient;
  let accounts: InMemoryInstagramAccountRepository;
  let tokens: InMemoryOAuthTokenStore<InstagramAccountId>;
  let complete: CompleteInstagramAuthorizationUseCase;
  let disconnect: DisconnectInstagramAccountUseCase;

  beforeEach(() => {
    const factory = new InstagramAccountFactory(createTestContext());
    auth = new FakeInstagramAuthClient();
    accounts = new InMemoryInstagramAccountRepository();
    tokens = new InMemoryOAuthTokenStore<InstagramAccountId>();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    complete = new CompleteInstagramAuthorizationUseCase(
      factory,
      accounts,
      persistence,
      auth,
      tokens,
    );
    disconnect = new DisconnectInstagramAccountUseCase(
      factory,
      accounts,
      persistence,
      tokens,
    );
  });

  it('connects the account with its page and stores the page token', async () => {
    const result = await complete.execute(INPUT);

    expect(result.isSuccess).toBe(true);
    expect(result.value).toMatchObject({
      instagram_id: auth.authorization.profile.instagram_id,
      username: 'toxictoastttv',
      page_id: auth.authorization.page_id,
      connected: true,
    });
    expect(tokens.items.get(result.value.id)).toEqual(auth.authorization.token);
  });

  it('refuses a login without all permissions', async () => {
    auth.authorization = {
      ...auth.authorization,
      token: { ...auth.authorization.token, scopes: ['instagram_basic'] },
    };

    const result = await complete.execute(INPUT);

    expect(result.isFailure).toBe(true);
    expect(result.error.message).toContain('instagram_manage_insights');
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
