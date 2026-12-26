import type { MigrationInterface } from 'typeorm';
import { CreateOpenFoodFactsTables1797866652031 } from './1797866652031-CreateOpenFoodFactsTables';

export const openfoodfactsMigrations: Array<new () => MigrationInterface> = [
  CreateOpenFoodFactsTables1797866652031,
];
