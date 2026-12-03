import type { DataSourceConfig } from '@toxictoast/shared-persistence';
import { CreateYouTubeTables1795889615330 } from './1795889615330-CreateYouTubeTables';
import { AddYouTubePublications1796317007546 } from './1796317007546-AddYouTubePublications';

export const youtubeMigrations: DataSourceConfig['migrations'] = [
  CreateYouTubeTables1795889615330,
  AddYouTubePublications1796317007546,
];
