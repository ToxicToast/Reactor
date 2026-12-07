import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { ClipFactory } from '@toxictoast/publisher-domain';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
} from '../testing/index.js';
import { AssignClipStreamUseCase } from './assign-clip-stream.usecase.js';

describe('AssignClipStreamUseCase', () => {
  it('assigns a clip to a twitch stream and removes it again', async () => {
    const factory = new ClipFactory(createTestContext());
    const clips = new InMemoryClipRepository();
    const assign = new AssignClipStreamUseCase(
      factory,
      clips,
      new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
    );
    const domain = factory.createDomain(clipData()).value;
    domain.toEvents();
    const clip = await clips.save(domain.toAnemic());

    const assigned = await assign.execute({
      id: clip.id,
      twitch_stream_id: '318322333543',
    });
    expect(assigned.value.twitch_stream_id).toBe('318322333543');

    const removed = await assign.execute({
      id: clip.id,
      twitch_stream_id: null,
    });
    expect(removed.value.twitch_stream_id).toBeNull();
  });
});
