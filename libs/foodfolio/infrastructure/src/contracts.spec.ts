import {
  FoodfolioItemDetailEvents,
  FoodfolioItemEvents,
  FoodfolioShoppingEntryEvents,
  FoodfolioTopics,
  TitledEvents,
  type FoodfolioItemDetailPayloadV1,
  type FoodfolioItemPayloadV1,
  type FoodfolioLocationPayloadV1,
  type FoodfolioShoppingEntryPayloadV1,
  type TitledPayloadV1,
  type TitledTreePayloadV1,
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
  CategoryEvents,
  CompanyEvents,
  ItemDetailEvents,
  ItemEvents,
  LocationEvents,
  PackagingEvents,
  ShoppingEntryEvents,
  WarehouseEvents,
  type CategoryId,
  type CompanyId,
  type ItemDetailEventPayload,
  type ItemEventPayload,
  type LocationEventPayload,
  type PackagingId,
  type ShoppingEntryEventPayload,
  type WarehouseId,
} from '@toxictoast/foodfolio-domain';
import type {
  TitledEventPayload,
  TitledTreeEventPayload,
} from '@toxictoast/shared-kernel';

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
      true as Compatible<
        Jsonified<TitledTreeEventPayload<CategoryId>>,
        TitledTreePayloadV1
      >,
      true as Compatible<
        Jsonified<LocationEventPayload>,
        FoodfolioLocationPayloadV1
      >,
      true as Compatible<Jsonified<ItemEventPayload>, FoodfolioItemPayloadV1>,
      true as Compatible<
        Jsonified<ItemDetailEventPayload>,
        FoodfolioItemDetailPayloadV1
      >,
      true as Compatible<
        Jsonified<ShoppingEntryEventPayload>,
        FoodfolioShoppingEntryPayloadV1
      >,
    ];

    expect(checks).toHaveLength(8);
  });

  it.each<
    [
      string,
      Readonly<Record<string, EventDefinitionLike>>,
      string,
      Readonly<Record<string, string>>,
    ]
  >([
    ['warehouse', WarehouseEvents, FoodfolioTopics.WAREHOUSE, TitledEvents],
    ['company', CompanyEvents, FoodfolioTopics.COMPANY, TitledEvents],
    ['packaging', PackagingEvents, FoodfolioTopics.PACKAGING, TitledEvents],
    ['category', CategoryEvents, FoodfolioTopics.CATEGORY, TitledEvents],
    ['location', LocationEvents, FoodfolioTopics.LOCATION, TitledEvents],
    ['item', ItemEvents, FoodfolioTopics.ITEM, FoodfolioItemEvents],
    [
      'item detail',
      ItemDetailEvents,
      FoodfolioTopics.ITEM_DETAIL,
      FoodfolioItemDetailEvents,
    ],
    [
      'shopping entry',
      ShoppingEntryEvents,
      FoodfolioTopics.SHOPPING_ENTRY,
      FoodfolioShoppingEntryEvents,
    ],
  ])(
    'publish the %s events under the contract topic and names',
    (_, definitions, topic, contractNames) => {
      expect(eventNamespacesOf(definitions)).toEqual([topic]);
      expect(eventNamesOf(definitions)).toEqual(contractNamesOf(contractNames));
    },
  );
});
