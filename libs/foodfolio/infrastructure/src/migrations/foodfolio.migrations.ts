import { CreateFoodfolioTables1797143608408 } from './1797143608408-CreateFoodfolioTables';
import type { MigrationInterface } from 'typeorm';

export const foodfolioMigrations: Array<new () => MigrationInterface> = [
  CreateFoodfolioTables1797143608408,
];
