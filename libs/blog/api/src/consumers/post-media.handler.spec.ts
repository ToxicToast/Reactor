import type { SyncPublicMediaUseCase } from '@toxictoast/blog-application';
import { Result } from '@toxictoast/shared-kernel';
import { PostMediaHandler } from './post-media.handler.js';

describe('PostMediaHandler', () => {
  it('syncs all public images, so removed ones are unpublished too', async () => {
    const execute = jest
      .fn()
      .mockResolvedValue(Result.ok({ published: 0, removed: 1 }));
    const handler = new PostMediaHandler({
      execute,
    } as unknown as SyncPublicMediaUseCase);

    await handler.handle();

    expect(execute).toHaveBeenCalledWith({});
  });
});
