import { randomBytes } from 'node:crypto';
import { SecretCipher } from '@toxictoast/shared-system';
import {
  FakeTikTokAuthClient,
  OPEN_ID,
  tiktokAccountAnemic,
} from '@toxictoast/tiktok-application/testing';
import type { TikTokAccountId } from '@toxictoast/tiktok-domain';
import { TikTokTestDatabase } from '../testing/index.js';
import { TypeOrmTikTokAccountRepository } from './typeorm-tiktok-account.repository.js';
import {
  TypeOrmOAuthTokenStore,
  TypeOrmPublicationCheckpointStore,
} from '@toxictoast/shared-persistence';
import {
  TikTokPublicationSchema,
  TikTokTokenSchema,
} from '../schemas/index.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01' as TikTokAccountId;
const OTHER_ID = '0192f3a0-0000-7000-8000-000000000c02' as TikTokAccountId;
const OTHER_OPEN_ID = 'another-open-id';
const NOW = new Date('2026-12-01T12:00:00Z');
const clock = { now: () => NOW };

describe('tiktok persistence', () => {
  const database = new TikTokTestDatabase();
  let accounts: TypeOrmTikTokAccountRepository;
  let tokens: TypeOrmOAuthTokenStore<TikTokAccountId>;

  beforeAll(async () => {
    await database.start();
    accounts = new TypeOrmTikTokAccountRepository(
      database.dataSource,
      database.context,
    );
    tokens = new TypeOrmOAuthTokenStore<TikTokAccountId>(
      database.dataSource,
      database.context,
      SecretCipher.withSingleKey(randomBytes(32)),
      clock,
      TikTokTokenSchema,
    );
  });

  afterEach(() => database.truncate());

  afterAll(() => database.stop());

  it('has migrations that match the schemas', async () => {
    const sql = await database.dataSource.driver.createSchemaBuilder().log();

    expect(sql.upQueries).toEqual([]);
  });

  describe('accounts', () => {
    it('saves and loads an account by id and open id', async () => {
      const account = tiktokAccountAnemic(ACCOUNT_ID);

      await accounts.save(account);

      expect(await accounts.findById(ACCOUNT_ID)).toEqual(account);
      expect(await accounts.findByOpenId(OPEN_ID)).toEqual(account);
      expect(await accounts.findByOpenId(OTHER_OPEN_ID)).toBeNull();
    });

    it('finds only connected accounts', async () => {
      await accounts.save(tiktokAccountAnemic(ACCOUNT_ID));
      await accounts.save(
        tiktokAccountAnemic(OTHER_ID, {
          open_id: OTHER_OPEN_ID,
          connected: false,
        }),
      );

      const connected = await accounts.findConnected();

      expect(
        connected.map((account) => {
          return account.id;
        }),
      ).toEqual([ACCOUNT_ID]);
    });
  });

  describe('tokens', () => {
    const token = new FakeTikTokAuthClient().authorization.token;

    it('stores access and refresh token encrypted and reads them back', async () => {
      await tokens.save(ACCOUNT_ID, token);

      const [row] = await database.dataSource.query(
        'SELECT access_token, refresh_token FROM tiktok_tokens',
      );
      expect(row.access_token).not.toBe(token.access_token);
      expect(row.refresh_token).not.toBe(token.refresh_token);
      expect(await tokens.find(ACCOUNT_ID)).toEqual(token);
    });
  });

  describe('publications', () => {
    const CLIP = '0192f3a0-0000-7000-8000-000000000d01';

    it('keeps the publish id once the draft reached the inbox', async () => {
      const checkpoints = new TypeOrmPublicationCheckpointStore(
        database.dataSource,
        database.context,
        clock,
        TikTokPublicationSchema,
      );

      await checkpoints.saveResumeToken(CLIP, 'v_inbox_file~v2.1');
      await checkpoints.saveRemoteId(CLIP, 'v_inbox_file~v2.1');

      expect(await checkpoints.find(CLIP)).toEqual({
        clip_id: CLIP,
        resume_token: 'v_inbox_file~v2.1',
        remote_id: 'v_inbox_file~v2.1',
      });
    });
  });
});
