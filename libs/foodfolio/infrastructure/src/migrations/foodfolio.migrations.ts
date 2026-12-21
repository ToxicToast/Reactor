import type { MigrationInterface } from 'typeorm';
import { CreateFoodfolioTables1797143608408 } from './1797143608408-CreateFoodfolioTables';
import { AddCategoriesAndLocations1797235404767 } from './1797235404767-AddCategoriesAndLocations';
import { AddItems1797609168209 } from './1797609168209-AddItems';
import { AddItemDetails1797853178157 } from './1797853178157-AddItemDetails';
import { AddShoppingEntries1797858946429 } from './1797858946429-AddShoppingEntries';
import { AddExpiryWarnings1797860977950 } from './1797860977950-AddExpiryWarnings';
import { AddItemDetailTitles1797861515515 } from './1797861515515-AddItemDetailTitles';

export const foodfolioMigrations: Array<new () => MigrationInterface> = [
  CreateFoodfolioTables1797143608408,
  AddCategoriesAndLocations1797235404767,
  AddItems1797609168209,
  AddItemDetails1797853178157,
  AddShoppingEntries1797858946429,
  AddExpiryWarnings1797860977950,
  AddItemDetailTitles1797861515515,
];
