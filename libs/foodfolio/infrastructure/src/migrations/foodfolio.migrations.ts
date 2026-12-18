import type { MigrationInterface } from 'typeorm';
import { CreateFoodfolioTables1797143608408 } from './1797143608408-CreateFoodfolioTables';
import { AddCategoriesAndLocations1797235404767 } from './1797235404767-AddCategoriesAndLocations';
import { AddItems1797609168209 } from './1797609168209-AddItems';

export const foodfolioMigrations: Array<new () => MigrationInterface> = [
  CreateFoodfolioTables1797143608408,
  AddCategoriesAndLocations1797235404767,
  AddItems1797609168209,
];
