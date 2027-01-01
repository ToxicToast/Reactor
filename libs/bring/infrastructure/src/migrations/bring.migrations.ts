import type { MigrationInterface } from 'typeorm';
import { CreateBringTables1798644099377 } from './1798644099377-CreateBringTables';

export const bringMigrations: Array<new () => MigrationInterface> = [
  CreateBringTables1798644099377,
];
