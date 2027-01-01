import { FoodfolioTopics } from '@toxictoast/contracts-events';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';

export const BRING_FOODFOLIO = {
  /** Bestand, min/max der Items und manuelle Einträge ändern die Einkaufsliste */
  TOPICS: [
    FoodfolioTopics.ITEM_DETAIL,
    FoodfolioTopics.ITEM,
    FoodfolioTopics.SHOPPING_ENTRY,
  ],
  /** genau die Rechte, die der Abgleich in Foodfolio braucht */
  PERMISSIONS: [
    FoodfolioPermission.SHOPPING_READ,
    FoodfolioPermission.ITEM_READ,
    FoodfolioPermission.PACKAGING_READ,
  ],
} as const;
