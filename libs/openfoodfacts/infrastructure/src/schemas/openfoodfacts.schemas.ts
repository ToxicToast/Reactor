import { OutboxSchema } from '@toxictoast/shared-persistence';
import { OpenFoodFactsProductSchema } from './openfoodfacts-product.schema.js';

export const openfoodfactsSchemas = [OpenFoodFactsProductSchema, OutboxSchema];
