import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { OpenFoodFactsProductSchema } from './openfoodfacts-product.schema.js';

export class OpenFoodFactsProductResponseDto extends createZodDto(
  z.object({ product: OpenFoodFactsProductSchema }),
) {}
