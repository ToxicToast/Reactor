import { InMemoryPublicationCheckpointStore } from '@toxictoast/shared-application/testing';
import { YouTubePublishError } from '../errors/index.js';
import {
  FakeYouTubeUploader,
  InMemoryYouTubeChannelRepository,
  youtubeChannelAnemic,
} from '../testing/index.js';
import { PublishYouTubeVideoUseCase } from './publish-youtube-video.usecase.js';

const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const INPUT = {
  clip_id: CLIP_ID,
  title: 'Der Flamer',
  description: null,
  privacy: 'private',
  size: 1000,
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('PublishYouTubeVideoUseCase', () => {
  let channels: InMemoryYouTubeChannelRepository;
  let uploader: FakeYouTubeUploader;
  let checkpoints: InMemoryPublicationCheckpointStore;
  let publish: PublishYouTubeVideoUseCase;

  beforeEach(async () => {
    channels = new InMemoryYouTubeChannelRepository();
    uploader = new FakeYouTubeUploader();
    checkpoints = new InMemoryPublicationCheckpointStore();
    publish = new PublishYouTubeVideoUseCase(channels, uploader, checkpoints);
    await channels.save(youtubeChannelAnemic('channel-1'));
  });

  it('creates a session, stores it and uploads from the start', async () => {
    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: 'video-1',
      error: null,
      retryable: false,
    });
    expect(uploader.uploads).toEqual([
      { session: 'https://upload.test/session-1', offset: 0 },
    ]);
    expect(checkpoints.items.get(CLIP_ID)).toEqual({
      clip_id: CLIP_ID,
      resume_token: 'https://upload.test/session-1',
      remote_id: 'video-1',
    });
  });

  it('returns a stored video id without uploading again', async () => {
    await checkpoints.saveRemoteId(CLIP_ID, 'video-0');

    const result = await publish.execute(INPUT);

    expect(result.value.remote_id).toBe('video-0');
    expect(uploader.sessions).toEqual([]);
    expect(uploader.uploads).toEqual([]);
  });

  it('resumes a stored session where google stopped', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'https://upload.test/old');
    uploader.queried = {
      state: 'incomplete',
      next_offset: 400,
      video_id: null,
    };

    await publish.execute(INPUT);

    expect(uploader.sessions).toEqual([]);
    expect(uploader.uploads).toEqual([
      { session: 'https://upload.test/old', offset: 400 },
    ]);
  });

  it('takes the video id of a session that already finished', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'https://upload.test/old');
    uploader.queried = {
      state: 'complete',
      next_offset: 0,
      video_id: 'video-7',
    };

    const result = await publish.execute(INPUT);

    expect(result.value.remote_id).toBe('video-7');
    expect(uploader.uploads).toEqual([]);
  });

  it('starts over when the session is gone', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'https://upload.test/old');

    await publish.execute(INPUT);

    expect(uploader.uploads).toEqual([
      { session: 'https://upload.test/session-1', offset: 0 },
    ]);
  });

  it('reports expected failures with their retry hint', async () => {
    uploader.failWith = new YouTubePublishError('quotaExceeded', false);

    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: null,
      error: 'quotaExceeded',
      retryable: false,
    });
    expect(checkpoints.items.get(CLIP_ID)?.resume_token).toBe(
      'https://upload.test/session-1',
    );
  });

  it('fails permanently without a connected channel', async () => {
    channels.items.clear();

    const result = await publish.execute(INPUT);

    expect(result.value.retryable).toBe(false);
    expect(result.value.error).toContain('No YouTube channel');
  });
});
