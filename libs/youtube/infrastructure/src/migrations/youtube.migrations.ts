import type { DataSourceConfig } from '@toxictoast/shared-persistence';
import { CreateYouTubeTables1795889615330 } from './1795889615330-CreateYouTubeTables';

export const youtubeMigrations: DataSourceConfig['migrations'] = [
  CreateYouTubeTables1795889615330,
];
