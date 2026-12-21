import { CompleteShoppingEntriesUseCase } from '@toxictoast/foodfolio-application';
import { InMemoryShoppingEntryRepository } from '@toxictoast/foodfolio-application/testing';
import {
  ShoppingEntryFactory,
  type ItemId,
} from '@toxictoast/foodfolio-domain';
import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ItemPurchasedHandler } from './item-purchased.handler.js';

const ITEM_ID = '01a29899-ff66-75e4-a455-01a7eb186c08' as ItemId;

describe('ItemPurchasedHandler', () => {
  let entries: InMemoryShoppingEntryRepository;
  let handler: ItemPurchasedHandler;

  beforeEach(async () => {
    const factory = new ShoppingEntryFactory(
      createUuidTestContext(new Date('2026-12-21T12:00:00Z')),
    );
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    entries = new InMemoryShoppingEntryRepository();
    handler = new ItemPurchasedHandler(
      new CompleteShoppingEntriesUseCase(factory, entries, persistence),
    );

    await entries.save(
      factory
        .createDomain({ title: null, item_id: ITEM_ID, quantity: 2 })
        .value.toAnemic(),
    );
  });

  it('checks off the open entries of the purchased item', async () => {
    await handler.handle({ item_id: ITEM_ID.toUpperCase() });

    expect(await entries.findOpen()).toHaveLength(0);
  });

  it('ignores a payload without a valid item id', async () => {
    await handler.handle({ item_id: 'abc' });
    await handler.handle({});

    expect(await entries.findOpen()).toHaveLength(1);
  });
});
