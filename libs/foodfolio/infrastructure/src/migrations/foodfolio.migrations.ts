import { CreateFoodfolioTables1797143608408 } from './1797143608408-CreateFoodfolioTables';
import type { MigrationInterface } from 'typeorm';
import { AddCategoriesAndLocations1797235404767 } from './1797235404767-AddCategoriesAndLocations';

export const foodfolioMigrations: Array<new () => MigrationInterface> = [
  CreateFoodfolioTables1797143608408,
  AddCategoriesAndLocations1797235404767,
];
