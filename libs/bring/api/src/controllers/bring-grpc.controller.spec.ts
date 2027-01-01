import { status } from '@grpc/grpc-js';
import { SyncBringUseCase } from '@toxictoast/bring-application';
import {
  FakeBringClient,
  FakeShoppingNeedSource,
  InMemoryBringLinkStore,
} from '@toxictoast/bring-application/testing';
import { BringPermission } from '@toxictoast/contracts-grpc';
import {
  grpcCode,
  testActor,
  TestActorProvider,
} from '@toxictoast/shared-grpc/testing';
import { BringGrpcController } from './bring-grpc.controller.js';

describe('BringGrpcController', () => {
  let actors: TestActorProvider;
  let bring: FakeBringClient;
  let controller: BringGrpcController;

  beforeEach(() => {
    actors = new TestActorProvider(testActor([BringPermission.LIST_WRITE]));
    const source = new FakeShoppingNeedSource();
    source.items = [
      { name: 'Monster Energy', quantity: 16, packaging: 'Dose' },
    ];
    bring = new FakeBringClient();
    controller = new BringGrpcController(
      new SyncBringUseCase(source, bring, new InMemoryBringLinkStore()),
      actors,
    );
  });

  it('writes the shopping list to Bring! and reports what changed', async () => {
    expect(await controller.syncBring()).toEqual({ saved: 1, removed: 0 });
    expect(bring.purchase.get('Monster Energy')).toBe('16 Dose');
  });

  it('requires the write permission', async () => {
    actors.actor = testActor([]);

    expect(await grpcCode(controller.syncBring())).toBe(
      status.PERMISSION_DENIED,
    );
  });
});
