import {
  FoodfolioTopics,
  TitledEvents,
  type TitledPayloadV1,
} from '@toxictoast/contracts-events';
import {
  contractNamesOf,
  eventNamesOf,
  eventNamespacesOf,
  type Compatible,
  type EventDefinitionLike,
  type Jsonified,
} from '@toxictoast/contracts-events/testing';
import {
  CompanyEvents,
  PackagingEvents,
  WarehouseEvents,
  type CompanyId,
  type PackagingId,
  type WarehouseId,
} from '@toxictoast/foodfolio-domain';
import type { TitledEventPayload } from '@toxictoast/shared-kernel';

describe('Event contracts', () => {
  it('match the serialized payloads', () => {
    const checks: Array<true> = [
      true as Compatible<
        Jsonified<TitledEventPayload<WarehouseId>>,
        TitledPayloadV1
      >,
      true as Compatible<
        Jsonified<TitledEventPayload<CompanyId>>,
        TitledPayloadV1
      >,
      true as Compatible<
        Jsonified<TitledEventPayload<PackagingId>>,
        TitledPayloadV1
      >,
    ];

    expect(checks).toHaveLength(3);
  });

  it.each<[string, Readonly<Record<string, EventDefinitionLike>>, string]>([
    ['warehouse', WarehouseEvents, FoodfolioTopics.WAREHOUSE],
    ['company', CompanyEvents, FoodfolioTopics.COMPANY],
    ['packaging', PackagingEvents, FoodfolioTopics.PACKAGING],
  ])(
    'publish the %s events under the contract topic and names',
    (_, definitions, topic) => {
      expect(eventNamespacesOf(definitions)).toEqual([topic]);
      expect(eventNamesOf(definitions)).toEqual(contractNamesOf(TitledEvents));
    },
  );
});
