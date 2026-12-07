import { PublishError } from '@toxictoast/shared-application';
import { InMemoryPublicationCheckpointStore } from '@toxictoast/shared-application/testing';
import {
  FakeTikTokDraftUploader,
  InMemoryTikTokAccountRepository,
  tiktokAccountAnemic,
} from '../testing/index.js';
import { PublishTikTokDraftUseCase } from './publish-tiktok-draft.usecase.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const INPUT = {
  clip_id: CLIP_ID,
  mime_type: 'video/mp4',
  size: 25_000_000,
  media_url: 'https://storage.test/download/clips/clip.mp4',
};

describe('PublishTikTokDraftUseCase', () => {
  let accounts: InMemoryTikTokAccountRepository;
  let uploader: FakeTikTokDraftUploader;
  let checkpoints: InMemoryPublicationCheckpointStore;
  let publish: PublishTikTokDraftUseCase;

  beforeEach(async () => {
    accounts = new InMemoryTikTokAccountRepository();
    uploader = new FakeTikTokDraftUploader();
    checkpoints = new InMemoryPublicationCheckpointStore();
    publish = new PublishTikTokDraftUseCase(accounts, uploader, checkpoints);
    await accounts.save(tiktokAccountAnemic(ACCOUNT_ID));
  });

  it('uploads, stores the publish id and waits for the inbox', async () => {
    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: 'v_inbox_file~v2.1',
      error: null,
      retryable: false,
    });
    expect(uploader.uploads).toEqual([
      {
        media_url: 'https://storage.test/download/clips/clip.mp4',
        mime_type: 'video/mp4',
        size: 25_000_000,
      },
    ]);
    expect(uploader.waited).toEqual(['v_inbox_file~v2.1']);
    expect(checkpoints.items.get(CLIP_ID)).toEqual({
      clip_id: CLIP_ID,
      resume_token: 'v_inbox_file~v2.1',
      remote_id: 'v_inbox_file~v2.1',
    });
  });

  it('returns a stored remote id without uploading again', async () => {
    await checkpoints.saveRemoteId(CLIP_ID, 'v_inbox_file~v2.0');

    const result = await publish.execute(INPUT);

    expect(result.value.remote_id).toBe('v_inbox_file~v2.0');
    expect(uploader.uploads).toEqual([]);
    expect(uploader.waited).toEqual([]);
  });

  it('only waits for an upload that already went through', async () => {
    await checkpoints.saveResumeToken(CLIP_ID, 'v_inbox_file~v2.7');

    const result = await publish.execute(INPUT);

    expect(result.value.remote_id).toBe('v_inbox_file~v2.7');
    expect(uploader.uploads).toEqual([]);
    expect(uploader.waited).toEqual(['v_inbox_file~v2.7']);
  });

  it('drops a failed draft and passes the retry hint on', async () => {
    uploader.status = { state: 'failed', detail: 'internal', retryable: true };

    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: null,
      error: 'TikTok could not process the draft: internal',
      retryable: true,
    });
    expect(checkpoints.items.get(CLIP_ID)?.resume_token).toBeNull();
  });

  it('reports expected failures with their retry hint', async () => {
    uploader.failWith = new PublishError(
      '403 spam_risk_too_many_pending_share',
      false,
    );

    const result = await publish.execute(INPUT);

    expect(result.value).toEqual({
      remote_id: null,
      error: '403 spam_risk_too_many_pending_share',
      retryable: false,
    });
  });

  it('fails permanently without a connected account', async () => {
    accounts.items.clear();

    const result = await publish.execute(INPUT);

    expect(result.value.retryable).toBe(false);
    expect(result.value.error).toContain('No TikTok account');
  });
});
