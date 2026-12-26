import { jsonResponse } from '@toxictoast/shared-system/testing';
import type { HttpFetch } from '@toxictoast/shared-types';
import { OpenFoodFactsApiError } from '../errors/index.js';
import { OpenFoodFactsApiSource } from './openfoodfacts-api-source.service.js';

const USER_AGENT = 'Azkaban/1.0 (test@example.org)';
const COLA = '5449000131805';

describe('OpenFoodFactsApiSource', () => {
  const calls: Array<{ url: URL; init: RequestInit }> = [];
  let answer: Response;
  const fakeFetch: HttpFetch = async (url, init) => {
    calls.push({ url, init });
    return answer;
  };
  const source = new OpenFoodFactsApiSource(
    { userAgent: USER_AGENT },
    fakeFetch,
  );

  beforeEach(() => {
    calls.length = 0;
  });

  it('asks for the product with our user agent and maps it', async () => {
    answer = jsonResponse({
      status: 1,
      product: { product_name: 'Coca-Cola Zero' },
    });

    const details = await source.product(COLA);

    expect(calls[0].url.toString()).toBe(
      `https://world.openfoodfacts.org/api/v2/product/${COLA}.json`,
    );
    expect(new Headers(calls[0].init.headers).get('User-Agent')).toBe(
      USER_AGENT,
    );
    expect(details?.name).toBe('Coca-Cola Zero');
  });

  it('returns null when Open Food Facts answers 404', async () => {
    answer = jsonResponse({ status: 0 }, 404);

    expect(await source.product(COLA)).toBeNull();
  });

  it('returns null when the body says the product is unknown', async () => {
    answer = jsonResponse({ status: 0 });

    expect(await source.product(COLA)).toBeNull();
  });

  it('throws on any other error', async () => {
    answer = jsonResponse({}, 503);

    await expect(source.product(COLA)).rejects.toBeInstanceOf(
      OpenFoodFactsApiError,
    );
  });
});
