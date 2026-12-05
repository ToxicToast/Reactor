import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryFileStorage,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { ClipFactory, type ClipAnemic } from '@toxictoast/publisher-domain';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
} from '../testing/index.js';
import { PurgeClipFilesUseCase } from './purge-clip-files.usecase.js';

describe('PurgeClipFilesUseCase', () => {
  let clips: InMemoryClipRepository;
  let storage: InMemoryFileStorage;
  let factory: ClipFactory;
  let purge: PurgeClipFilesUseCase;

  const stored = async (cancel: boolean): Promise<ClipAnemic> => {
    const data = clipData();
    const clip = factory.createDomain(data).value;
    clip.confirmUpload(data.size);
    if (cancel) {
      clip.cancel();
    } else {
      clip.release();
    }
    clip.toEvents();
    return clips.save(clip.toAnemic());
  };

  beforeEach(() => {
    const ctx = createTestContext();
    factory = new ClipFactory(ctx);
    clips = new InMemoryClipRepository();
    storage = new InMemoryFileStorage();
    purge = new PurgeClipFilesUseCase(
      factory,
      clips,
      storage,
      new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
      ctx,
    );
  });

  it('removes the file of a cancelled clip and marks it purged', async () => {
    const cancelled = await stored(true);

    const result = await purge.execute({ limit: 10 });

    expect(result.value).toEqual({ purged: 1 });
    expect(storage.deleted).toEqual([cancelled.object_key]);
    expect(clips.items.get(cancelled.id)?.upload_status).toBe('purged');
  });

  it('leaves clips alone that may still be published', async () => {
    const queued = await stored(false);

    const result = await purge.execute({ limit: 10 });

    expect(result.value).toEqual({ purged: 0 });
    expect(storage.deleted).toEqual([]);
    expect(clips.items.get(queued.id)?.upload_status).toBe('ready');
  });

  it('does not remove a file twice', async () => {
    await stored(true);
    await purge.execute({ limit: 10 });

    const again = await purge.execute({ limit: 10 });

    expect(again.value).toEqual({ purged: 0 });
    expect(storage.deleted).toHaveLength(1);
  });
});
