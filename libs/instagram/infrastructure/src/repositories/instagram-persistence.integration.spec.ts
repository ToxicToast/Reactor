import { randomBytes } from 'node:crypto';
import {
  FakeInstagramAuthClient,
  INSTAGRAM_ID,
  instagramAccountAnemic,
} from '@toxictoast/instagram-application/testing';
import type { InstagramAccountId } from '@toxictoast/instagram-domain';
import { SecretCipher } from '@toxictoast/shared-system';
import { InstagramTestDatabase } from '../testing/index.js';
import { TypeOrmInstagramAccountRepository } from './typeorm-instagram-account.repository.js';
import {
  TypeOrmOAuthTokenStore,
  TypeOrmPublicationCheckpointStore,
} from '@toxictoast/shared-persistence';
import {
  InstagramPublicationSchema,
  InstagramTokenSchema,
} from '../schemas/index.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000b01' as InstagramAccountId;
const OTHER_ID = '0192f3a0-0000-7000-8000-000000000b02' as InstagramAccountId;
const OTHER_INSTAGRAM_ID = '17841400000000000';
const NOW = new Date('2026-11-29T12:00:00Z');
const clock = { now: () => NOW };

describe('instagram persistence', () => {
  const database = new InstagramTestDatabase();
  let accounts: TypeOrmInstagramAccountRepository;
  let tokens: TypeOrmOAuthTokenStore<InstagramAccountId>;

  beforeAll(async () => {
    await database.start();
    accounts = new TypeOrmInstagramAccountRepository(
      database.dataSource,
      database.context,
    );
    tokens = new TypeOrmOAuthTokenStore<InstagramAccountId>(
      database.dataSource,
      database.context,
      SecretCipher.withSingleKey(randomBytes(32)),
      clock,
      InstagramTokenSchema,
    );
  });

  afterEach(() => database.truncate());

  afterAll(() => database.stop());

  it('has migrations that match the schemas', async () => {
    const sql = await database.dataSource.driver.createSchemaBuilder().log();

    expect(sql.upQueries).toEqual([]);
  });

  describe('accounts', () => {
    it('saves and loads an account by id and instagram id', async () => {
      const account = instagramAccountAnemic(ACCOUNT_ID);

      await accounts.save(account);

      expect(await accounts.findById(ACCOUNT_ID)).toEqual(account);
      expect(await accounts.findByInstagramId(INSTAGRAM_ID)).toEqual(account);
      expect(await accounts.findByInstagramId(OTHER_INSTAGRAM_ID)).toBeNull();
    });

    it('finds only connected accounts', async () => {
      await accounts.save(instagramAccountAnemic(ACCOUNT_ID));
      await accounts.save(
        instagramAccountAnemic(OTHER_ID, {
          instagram_id: OTHER_INSTAGRAM_ID,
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
    const token = new FakeInstagramAuthClient().authorization.token;

    it('stores the page token encrypted and reads it back', async () => {
      await tokens.save(ACCOUNT_ID, token);

      const [row] = await database.dataSource.query(
        'SELECT access_token FROM instagram_tokens',
      );
      expect(row.access_token).not.toBe(token.access_token);
      expect(await tokens.find(ACCOUNT_ID)).toEqual(token);
    });
  });

  describe('publications', () => {
    const CLIP = '0192f3a0-0000-7000-8000-000000000d01';

    it('keeps the container until the reel is published', async () => {
      const checkpoints = new TypeOrmPublicationCheckpointStore(
        database.dataSource,
        database.context,
        clock,
        InstagramPublicationSchema,
      );

      await checkpoints.saveResumeToken(CLIP, 'container-1');
      await checkpoints.saveRemoteId(CLIP, 'media-1');

      expect(await checkpoints.find(CLIP)).toEqual({
        clip_id: CLIP,
        resume_token: 'container-1',
        remote_id: 'media-1',
      });
    });
  });
});
