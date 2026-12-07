import { PublishError } from '@toxictoast/shared-application';
import { InMemoryPublicationCheckpointStore } from '@toxictoast/shared-application/testing';
import {
  FakeInstagramReelPublisher,
  InMemoryInstagramAccountRepository,
  instagramAccountAnemic,
} from '../testing/index.js';
import { PublishInstagramReelUseCase } from './publish-instagram-reel.usecase.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000b01';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const INPUT = {
  clip_id: CLIP_ID,
  caption: 'Der Flamer #wow',
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('PublishInstagramReelUseCase', () => {
  let accounts: InMemoryInstagramAccountRepository;
  let publisher: FakeInstagramReelPublisher;
  let checkpoints: InMemoryPublicationCheckpointStore;
  let publish: PublishInstagramReelUseCase;

  beforeEach(async () => {
    accounts = new InMemoryInstagramAccountRepository();
    publisher = new FakeInstagramReelPublisher();
    checkpoints = new InMemoryPublicationCheckpointStore();
    publish = new PublishInstagramReelUseCase(accounts, publisher, checkpoints);
    await accounts.save(instagramAccountAnemic(ACCOUNT_ID));
  });

  it('creates and stores a container, waits for it and publishes it', async () => {
    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: 'media-1',
      error: null,
      retryable: false,
    });
    expect(publisher.containers).toEqual([
      {
        media_url: 'https://storage.test/download/clips/clip.mp4',
        caption: 'Der Flamer #wow',
      },
    ]);
    expect(publisher.published).toEqual(['container-1']);
    expect(checkpoints.items.get(CLIP_ID)).toEqual({
      clip_id: CLIP_ID,
      resume_token: 'container-1',
      remote_id: 'media-1',
    });
  });

  it('returns a stored media id without publishing again', async () => {
    await checkpoints.saveRemoteId(CLIP_ID, 'media-0');

    const result = await publish.execute(INPUT);

    expect(result.value.remote_id).toBe('media-0');
    expect(publisher.containers).toEqual([]);
    expect(publisher.published).toEqual([]);
  });

  it('reuses a stored container instead of creating a second reel', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'container-7');

    await publish.execute(INPUT);

    expect(publisher.containers).toEqual([]);
    expect(publisher.waited).toEqual(['container-7']);
    expect(publisher.published).toEqual(['container-7']);
  });

  it('drops a failed container and retries later', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'container-7');
    publisher.status = { state: 'failed', detail: 'ERROR: video too long' };

    const result = await publish.execute(INPUT);

    expect(result.value.retryable).toBe(true);
    expect(result.value.error).toContain('ERROR: video too long');
    expect(checkpoints.items.get(CLIP_ID)?.resume_token).toBeNull();
    expect(publisher.published).toEqual([]);
  });

  it('stops for a manual check when the container is already published', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'container-7');
    publisher.status = { state: 'published', detail: null };

    const result = await publish.execute(INPUT);

    expect(result.value.retryable).toBe(false);
    expect(result.value.error).toContain('container-7');
    expect(checkpoints.items.get(CLIP_ID)?.resume_token).toBe('container-7');
    expect(publisher.published).toEqual([]);
  });

  it('reports expected failures with their retry hint', async () => {
    publisher.failWith = new PublishError(
      '190 Invalid OAuth access token',
      false,
    );

    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: null,
      error: '190 Invalid OAuth access token',
      retryable: false,
    });
  });

  it('fails permanently without a connected account', async () => {
    accounts.items.clear();

    const result = await publish.execute(INPUT);

    expect(result.value.retryable).toBe(false);
    expect(result.value.error).toContain('No Instagram account');
  });
});
