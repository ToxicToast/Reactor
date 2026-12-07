import { randomBytes } from 'node:crypto';
import {
  TypeOrmOAuthTokenStore,
  TypeOrmPublicationCheckpointStore,
} from '@toxictoast/shared-persistence';
import { SecretCipher } from '@toxictoast/shared-system';
import {
  FakeYouTubeAuthClient,
  YOUTUBE_ID,
  youtubeChannelAnemic,
} from '@toxictoast/youtube-application/testing';
import type { YouTubeChannelId } from '@toxictoast/youtube-domain';
import {
  YouTubePublicationSchema,
  YouTubeTokenSchema,
} from '../schemas/index.js';
import { YouTubeTestDatabase } from '../testing/index.js';
import { TypeOrmYouTubeChannelRepository } from './typeorm-youtube-channel.repository.js';

const CHANNEL_ID = '0192f3a0-0000-7000-8000-000000000a01' as YouTubeChannelId;
const OTHER_ID = '0192f3a0-0000-7000-8000-000000000a02' as YouTubeChannelId;
const OTHER_YOUTUBE_ID = 'UCzyxwvutsrqponmlkjihgfe';
const NOW = new Date('2026-11-28T18:00:00Z');
const clock = { now: () => NOW };

describe('youtube persistence', () => {
  const database = new YouTubeTestDatabase();
  let channels: TypeOrmYouTubeChannelRepository;
  let tokens: TypeOrmOAuthTokenStore<YouTubeChannelId>;

  beforeAll(async () => {
    await database.start();
    channels = new TypeOrmYouTubeChannelRepository(
      database.dataSource,
      database.context,
    );
    tokens = new TypeOrmOAuthTokenStore<YouTubeChannelId>(
      database.dataSource,
      database.context,
      SecretCipher.withSingleKey(randomBytes(32)),
      clock,
      YouTubeTokenSchema,
    );
  });

  afterEach(() => database.truncate());

  afterAll(() => database.stop());

  it('has migrations that match the schemas', async () => {
    const sql = await database.dataSource.driver.createSchemaBuilder().log();

    expect(sql.upQueries).toEqual([]);
  });

  describe('channels', () => {
    it('saves and loads a channel by id and youtube id', async () => {
      const channel = youtubeChannelAnemic(CHANNEL_ID);

      await channels.save(channel);

      expect(await channels.findById(CHANNEL_ID)).toEqual(channel);
      expect(await channels.findByYouTubeId(YOUTUBE_ID)).toEqual(channel);
      expect(await channels.findByYouTubeId(OTHER_YOUTUBE_ID)).toBeNull();
    });

    it('stores a channel without handle', async () => {
      const channel = youtubeChannelAnemic(CHANNEL_ID, { handle: null });

      await channels.save(channel);

      expect((await channels.findById(CHANNEL_ID))?.handle).toBeNull();
    });

    it('finds only connected channels', async () => {
      await channels.save(youtubeChannelAnemic(CHANNEL_ID));
      await channels.save(
        youtubeChannelAnemic(OTHER_ID, {
          youtube_id: OTHER_YOUTUBE_ID,
          connected: false,
        }),
      );

      const connected = await channels.findConnected();

      expect(
        connected.map((channel) => {
          return channel.id;
        }),
      ).toEqual([CHANNEL_ID]);
    });
  });

  describe('tokens', () => {
    const token = new FakeYouTubeAuthClient().authorization.token;

    it('stores tokens encrypted and reads them back', async () => {
      await tokens.save(CHANNEL_ID, token);

      const [row] = await database.dataSource.query(
        'SELECT access_token, refresh_token FROM youtube_tokens',
      );
      expect(row.access_token).not.toBe(token.access_token);
      expect(row.refresh_token).not.toBe(token.refresh_token);
      expect(await tokens.find(CHANNEL_ID)).toEqual(token);
    });

    it('removes the token of a channel', async () => {
      await tokens.save(CHANNEL_ID, token);

      await tokens.remove(CHANNEL_ID);

      expect(await tokens.find(CHANNEL_ID)).toBeNull();
    });
  });

  describe('publications', () => {
    const CLIP = '0192f3a0-0000-7000-8000-000000000d01';

    it('keeps a known video id when the session changes', async () => {
      const checkpoints = new TypeOrmPublicationCheckpointStore(
        database.dataSource,
        database.context,
        clock,
        YouTubePublicationSchema,
      );

      expect(await checkpoints.find(CLIP)).toBeNull();
      await checkpoints.saveResumeToken(CLIP, 'https://upload.test/session-1');
      await checkpoints.saveRemoteId(CLIP, 'video-1');
      await checkpoints.saveResumeToken(CLIP, null);

      expect(await checkpoints.find(CLIP)).toEqual({
        clip_id: CLIP,
        resume_token: null,
        remote_id: 'video-1',
      });
    });
  });
});
