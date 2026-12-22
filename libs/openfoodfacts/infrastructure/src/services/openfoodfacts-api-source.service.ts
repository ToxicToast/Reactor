import type { OpenFoodFactsSource } from '@toxictoast/openfoodfacts-application';
import type { OpenFoodFactsProductDetails } from '@toxictoast/openfoodfacts-domain';
import {
  HTTP_STATUSES,
  HTTP_TIMEOUTS,
  type HttpFetch,
  type Nullable,
} from '@toxictoast/shared-types';
import {
  OPENFOODFACTS_API,
  OPENFOODFACTS_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';
import type { OpenFoodFactsApiResponse } from '../data/index.js';
import { OpenFoodFactsApiError } from '../errors/index.js';
import { productDetailsFromApi } from '../functions/index.js';
import type { OpenFoodFactsConfig } from '../interfaces/index.js';

/** liest ein Produkt je EAN; Lesen braucht keinen Login, aber einen eigenen User-Agent */
export class OpenFoodFactsApiSource implements OpenFoodFactsSource {
  constructor(
    private readonly config: OpenFoodFactsConfig,
    private readonly fetcher: HttpFetch = fetch,
  ) {}

  async product(ean: string): Promise<Nullable<OpenFoodFactsProductDetails>> {
    const response = await this.fetcher(
      new URL(
        `${OPENFOODFACTS_API.BASE_URL}/${OPENFOODFACTS_API.PRODUCT_PATH}/${ean}${OPENFOODFACTS_API.JSON_SUFFIX}`,
      ),
      {
        headers: {
          'User-Agent': this.config.userAgent,
          Accept: OPENFOODFACTS_API.JSON_CONTENT_TYPE,
        },
        signal: AbortSignal.timeout(HTTP_TIMEOUTS.API_MS),
      },
    );
    if (response.status === HTTP_STATUSES.NOT_FOUND) {
      return null;
    }
    if (!response.ok) {
      throw new OpenFoodFactsApiError(
        response.status,
        `${OPENFOODFACTS_INFRASTRUCTURE_MESSAGES.REQUEST_FAILED} ${response.status}`,
      );
    }

    const body = (await response.json()) as OpenFoodFactsApiResponse;
    if (body.status !== OPENFOODFACTS_API.FOUND_STATUS || !body.product) {
      return null;
    }
    return productDetailsFromApi(body.product);
  }
}
