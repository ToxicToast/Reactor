import { titledTreeSchema } from '@toxictoast/shared-persistence';

export const CategorySchema = titledTreeSchema({
  name: 'Category',
  tableName: 'categories',
});
