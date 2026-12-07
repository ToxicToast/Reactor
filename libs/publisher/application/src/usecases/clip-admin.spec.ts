import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryFileStorage,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { ClipFactory } from '@toxictoast/publisher-domain';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
} from '../testing/index.js';
import { ConfirmClipUploadUseCase } from './confirm-clip-upload.usecase.js';
import { GetClipUseCase } from './get-clip.usecase.js';
import { ReleaseClipUseCase } from './release-clip.usecase.js';
import { RequestClipUploadUseCase } from './request-clip-upload.usecase.js';

describe('Clip administration', () => {
  let clips: InMemoryClipRepository;
  let storage: InMemoryFileStorage;
  let outbox: InMemoryOutbox;
  let request: RequestClipUploadUseCase;
  let confirm: ConfirmClipUploadUseCase;
  let release: ReleaseClipUseCase;

  beforeEach(() => {
    const factory = new ClipFactory(createTestContext());
    const persistence = new DomainPersistence(
      (outbox = new InMemoryOutbox()),
      new ImmediateUnitOfWork(),
    );
    clips = new InMemoryClipRepository();
    storage = new InMemoryFileStorage();
    request = new RequestClipUploadUseCase(
      factory,
      clips,
      storage,
      persistence,
    );
    confirm = new ConfirmClipUploadUseCase(
      factory,
      clips,
      storage,
      persistence,
    );
    release = new ReleaseClipUseCase(factory, clips, persistence);
  });

  it('creates a draft and hands out an upload url for one hour', async () => {
    const result = await request.execute(clipData());

    expect(result.value.clip).toMatchObject({
      status: 'draft',
      upload_status: 'pending',
    });
    expect(result.value.upload_url).toBe(
      `https://storage.test/upload/${result.value.clip.object_key}`,
    );
    expect(result.value.expires_in).toBe(3600);
    expect(outbox.events.map((event) => event.event_name)).toEqual(['created']);
  });

  it('confirms the upload with the stored size and refuses a wrong type', async () => {
    const { clip } = (await request.execute(clipData())).value;

    expect((await confirm.execute({ id: clip.id })).error.code).toBe(
      'CONFLICT',
    );

    storage.files.set(clip.object_key, {
      size: 41 * 1024 * 1024,
      mime_type: 'video/webm',
    });
    expect((await confirm.execute({ id: clip.id })).error.code).toBe(
      'VALIDATION',
    );

    storage.files.set(clip.object_key, {
      size: 41 * 1024 * 1024,
      mime_type: 'video/mp4',
    });
    const confirmed = await confirm.execute({ id: clip.id });
    expect(confirmed.value).toMatchObject({
      upload_status: 'ready',
      size: 41 * 1024 * 1024,
    });
  });

  it('releases a confirmed clip and finds it again', async () => {
    const { clip } = (await request.execute(clipData())).value;
    storage.files.set(clip.object_key, {
      size: clip.size,
      mime_type: clip.mime_type,
    });
    await confirm.execute({ id: clip.id });

    await release.execute({ id: clip.id });

    const found = await new GetClipUseCase(clips).execute({ id: clip.id });
    expect(found.value.status).toBe('queued');
  });
});
