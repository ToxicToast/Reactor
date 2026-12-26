import {
  titledTreeColumns,
  titledTreeIndices,
} from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { LocationRow } from '../interfaces/index.js';

export const LocationSchema = new EntitySchema<LocationRow>({
  name: 'Location',
  tableName: 'locations',
  columns: {
    ...titledTreeColumns,
    freezer: { type: 'boolean', default: false },
  },
  indices: titledTreeIndices('locations'),
});
