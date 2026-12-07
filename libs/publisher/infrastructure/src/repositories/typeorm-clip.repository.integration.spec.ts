import {
  ClipFactory,
  type ClipAnemic,
  type ClipData,
} from '@toxictoast/publisher-domain';
import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import { TIME_MS } from '@toxictoast/shared-types';
import { PublisherTestDatabase } from '../testing/index.js';
import { TypeOrmClipRepository } from './typeorm-clip.repository.js';

const NOW = new Date('2026-12-05T18:00:00Z');
const SIZE = 40 * 1024 * 1024;

const DATA: ClipData = {
  filename: 'clip-013.mp4',
  mime_type: 'video/mp4',
  size: SIZE,
  publish_at: NOW,
  targets: [
    {
      platform: 'youtube',
      title: 'Der Flamer',
      caption: null,
      privacy: 'public',
    },
    {
      platform: 'instagram',
      title: null,
      caption: '#warhammer',
      privacy: null,
    },
  ],
};

const byPlatform = (clip: ClipAnemic | null) => {
  return [...(clip?.targets ?? [])].sort((a, b) => {
    return a.platform.localeCompare(b.platform);
  });
};

describe('TypeOrmClipRepository', () => {
  const database = new PublisherTestDatabase();
  let clips: TypeOrmClipRepository;
  let sequence = 0;

  const clip = (
    publishAt: Date,
    released = true,
  ): ReturnType<ClipFactory['createDomain']>['value'] => {
    sequence++;
    const factory = new ClipFactory(
      createFixedTestContext(
        `0192f3a0-0000-7000-8000-${`${sequence}`.padStart(12, '0')}`,
        () => NOW,
      ),
    );
    const domain = factory.createDomain({
      ...DATA,
      publish_at: publishAt,
    }).value;
    domain.confirmUpload(SIZE);
    if (released) {
      domain.release();
    }
    return domain;
  };

  beforeAll(async () => {
    await database.start();
    clips = new TypeOrmClipRepository(database.dataSource, database.context);
  });

  afterEach(() => database.truncate());

  afterAll(() => database.stop());

  it('saves a clip with its targets and loads it back', async () => {
    const saved = await clips.save(clip(NOW).toAnemic());

    const loaded = await clips.findById(saved.id);

    expect({ ...loaded, targets: byPlatform(loaded) }).toEqual({
      ...saved,
      targets: byPlatform(saved),
    });
  });

  it('replaces the targets when a clip changes', async () => {
    const domain = clip(NOW);
    await clips.save(domain.toAnemic());
    domain.updateTargets([DATA.targets[1]]);

    await clips.save(domain.toAnemic());

    const loaded = await clips.findById(domain.toAnemic().id);
    expect(loaded?.targets.map((target) => target.platform)).toEqual([
      'instagram',
    ]);
  });

  it('finds released, uploaded and due clips only, oldest first', async () => {
    const due = clip(new Date(NOW.getTime() - TIME_MS.HOUR));
    const older = clip(new Date(NOW.getTime() - TIME_MS.DAY));
    const future = clip(new Date(NOW.getTime() + TIME_MS.HOUR));
    const draft = clip(new Date(NOW.getTime() - TIME_MS.HOUR), false);
    for (const domain of [due, older, future, draft]) {
      await clips.save(domain.toAnemic());
    }

    const found = await clips.findDue(NOW, 10);

    expect(found.map((entry) => entry.id)).toEqual([
      older.toAnemic().id,
      due.toAnemic().id,
    ]);
    expect(await clips.findDue(NOW, 1)).toHaveLength(1);
  });

  it('finds a clip again once its lease has expired', async () => {
    const domain = clip(NOW);
    domain.claim('youtube', NOW);
    domain.claim('instagram', NOW);
    await clips.save(domain.toAnemic());

    expect(await clips.findDue(NOW, 10)).toEqual([]);
    expect(
      await clips.findDue(new Date(NOW.getTime() + 31 * TIME_MS.MINUTE), 10),
    ).toHaveLength(1);
  });

  it('finds cancelled clips for removal until their file is gone', async () => {
    const cancelled = clip(NOW, false);
    cancelled.cancel();
    const queued = clip(NOW);
    for (const domain of [cancelled, queued]) {
      await clips.save(domain.toAnemic());
    }

    const found = await clips.findPurgeable(NOW, 10);

    expect(found.map((entry) => entry.id)).toEqual([cancelled.toAnemic().id]);

    cancelled.purge(NOW);
    await clips.save(cancelled.toAnemic());

    expect(await clips.findPurgeable(NOW, 10)).toEqual([]);
  });

  it('knows which posts a target points to', async () => {
    const domain = clip(NOW);
    domain.claim('youtube', NOW);
    domain.markPublished('youtube', 'video-1', NOW);
    await clips.save(domain.toAnemic());

    expect(
      await clips.hasPost({ platform: 'youtube', remote_id: 'video-1' }),
    ).toBe(true);
    expect(
      await clips.hasPost({ platform: 'instagram', remote_id: 'video-1' }),
    ).toBe(false);
  });

  it('finds published targets that still wait for their post', async () => {
    const domain = clip(NOW);
    domain.claim('youtube', NOW);
    domain.markPublished('youtube', 'video-1', NOW);
    domain.claim('instagram', NOW);
    domain.markPublished('instagram', 'media-1', NOW);
    await clips.save(domain.toAnemic());

    expect(await clips.findUnlinked('youtube', NOW, 10)).toEqual([]);

    const unlinked = clip(NOW);
    unlinked.claim('youtube', NOW);
    unlinked.markPublished('youtube', 'video-2', NOW);
    await clips.save(unlinked.toAnemic());

    expect(await clips.findUnlinked('instagram', NOW, 10)).toEqual([]);
  });
});
