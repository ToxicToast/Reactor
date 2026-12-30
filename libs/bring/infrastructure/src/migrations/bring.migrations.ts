import type { MigrationInterface } from 'typeorm';

export const bringMigrations: Array<new () => MigrationInterface> = [];
