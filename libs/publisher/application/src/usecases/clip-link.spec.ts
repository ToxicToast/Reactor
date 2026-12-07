import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { ClipFactory, type ClipAnemic } from '@toxictoast/publisher-domain';
import { TIME_MS } from '@toxictoast/shared-types';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
  InMemoryPostRepository,
  post,
  TEST_NOW,
} from '../testing/index.js';
import { LinkClipTargetUseCase } from './link-clip-target.usecase.js';
import { ListUnlinkedTargetsUseCase } from './list-unlinked-targets.usecase.js';

const TIKTOK_DATA = clipData({
  targets: [{ platform: 'tiktok', title: null, caption: null, privacy: null }],
});

describe('TikTok post links', () => {
  let clips: InMemoryClipRepository;
  let posts: InMemoryPostRepository;
  let factory: ClipFactory;
  let list: ListUnlinkedTargetsUseCase;
  let link: LinkClipTargetUseCase;

  const inbox = async (publishedAt: Date): Promise<ClipAnemic> => {
    const clip = factory.createDomain(TIKTOK_DATA).value;
    clip.confirmUpload(TIKTOK_DATA.size);
    clip.release();
    clip.claim('tiktok', publishedAt);
    clip.markPublished('tiktok', 'v_inbox_file~v2.1', publishedAt);
    clip.toEvents();
    return clips.save(clip.toAnemic());
  };

  beforeEach(() => {
    const ctx = createTestContext();
    factory = new ClipFactory(ctx);
    clips = new InMemoryClipRepository();
    posts = new InMemoryPostRepository();
    list = new ListUnlinkedTargetsUseCase(clips, ctx);
    link = new LinkClipTargetUseCase(
      factory,
      clips,
      new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
      posts,
    );
  });

  it('lists tiktok drafts of the last seven days that have no post yet', async () => {
    const recent = await inbox(TEST_NOW);
    await inbox(new Date(TEST_NOW.getTime() - 8 * TIME_MS.DAY));

    const result = await list.execute({ platform: 'tiktok', limit: 10 });

    expect(result.value).toEqual([
      {
        clip_id: recent.id,
        platform: 'tiktok',
        remote_id: 'v_inbox_file~v2.1',
      },
    ]);
  });

  it('links the post and marks an already synced post as published', async () => {
    const clip = await inbox(TEST_NOW);
    await posts.save(post('7512345678901234567', { platform: 'tiktok' }));

    const result = await link.execute({
      id: clip.id,
      platform: 'tiktok',
      post_remote_id: '7512345678901234567',
    });

    expect(result.value.targets[0].post_remote_id).toBe('7512345678901234567');
    expect(
      (
        await posts.find({
          platform: 'tiktok',
          remote_id: '7512345678901234567',
        })
      )?.origin,
    ).toBe('published');
    expect(
      (await list.execute({ platform: 'tiktok', limit: 10 })).value,
    ).toEqual([]);
  });
});
