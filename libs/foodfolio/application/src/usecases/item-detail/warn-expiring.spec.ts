import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  ItemDetailFactory,
  type ItemId,
  type ItemVariantId,
  type LocationId,
} from '@toxictoast/foodfolio-domain';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { InMemoryItemDetailRepository } from '../../testing/index.js';
import { WarnExpiringItemDetailsUseCase } from './warn-expiring-item-details.usecase.js';

const NOW = new Date('2026-12-21T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

describe('WarnExpiringItemDetailsUseCase', () => {
  let details: InMemoryItemDetailRepository;
  let outbox: InMemoryOutbox;
  let warn: WarnExpiringItemDetailsUseCase;
  let factory: ItemDetailFactory;

  beforeEach(() => {
    const ctx = createUuidTestContext(NOW);
    details = new InMemoryItemDetailRepository();
    outbox = new InMemoryOutbox();
    factory = new ItemDetailFactory(ctx);
    warn = new WarnExpiringItemDetailsUseCase(
      factory,
      details,
      new DomainPersistence(outbox, new ImmediateUnitOfWork()),
      ctx.date,
      3,
    );
  });

  const store = async (days: number): Promise<void> => {
    const detail = factory.createDomain({
      item_id: 'item-1' as ItemId,
      variant_id: 'variant-1' as ItemVariantId,
      location_id: 'keller' as LocationId,
      item_title: 'Milch',
      variant_title: '1 l',
      location_title: 'Kühlschrank',
      warehouse_id: null,
      price: null,
      art_no: null,
      returnable: false,
      purchased_at: undefined,
      expires_at: new Date(NOW.getTime() + days * DAY),
    }).value;
    await details.save(detail.toAnemic());
  };

  it('reports expiring and expired packages once', async () => {
    await store(2);
    await store(10);
    await store(-1);

    const first = await warn.execute();
    const second = await warn.execute();

    expect(first.value).toEqual({ expiring: 1, expired: 1 });
    expect(second.value).toEqual({ expiring: 0, expired: 0 });
    expect(outbox.events.map((event) => event.event_name).sort()).toEqual([
      'expired',
      'expiring',
    ]);
  });
});
