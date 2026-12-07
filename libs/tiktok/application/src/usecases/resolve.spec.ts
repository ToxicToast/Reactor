import {
  FakeTikTokDraftUploader,
  InMemoryTikTokAccountRepository,
  tiktokAccountAnemic,
} from '../testing/index.js';
import { ResolveTikTokDraftsUseCase } from './resolve-tiktok-drafts.usecase.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01';

describe('ResolveTikTokDraftsUseCase', () => {
  let accounts: InMemoryTikTokAccountRepository;
  let uploader: FakeTikTokDraftUploader;
  let resolve: ResolveTikTokDraftsUseCase;

  beforeEach(async () => {
    accounts = new InMemoryTikTokAccountRepository();
    uploader = new FakeTikTokDraftUploader();
    resolve = new ResolveTikTokDraftsUseCase(accounts, uploader);
    await accounts.save(tiktokAccountAnemic(ACCOUNT_ID));
  });

  it('returns the video id of drafts that were posted', async () => {
    uploader.posted.set('v_inbox_file~v2.1', '7512345678901234567');

    const result = await resolve.execute({
      publish_ids: ['v_inbox_file~v2.1', 'v_inbox_file~v2.2'],
    });

    expect(result.value.drafts).toEqual([
      { publish_id: 'v_inbox_file~v2.1', post_id: '7512345678901234567' },
      { publish_id: 'v_inbox_file~v2.2', post_id: null },
    ]);
  });

  it('keeps every draft open without a connected account', async () => {
    accounts.items.clear();
    uploader.posted.set('v_inbox_file~v2.1', '7512345678901234567');

    const result = await resolve.execute({
      publish_ids: ['v_inbox_file~v2.1'],
    });

    expect(result.value.drafts).toEqual([
      { publish_id: 'v_inbox_file~v2.1', post_id: null },
    ]);
  });
});
