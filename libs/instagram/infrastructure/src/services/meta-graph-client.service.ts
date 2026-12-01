import type { Nullable } from '@toxictoast/shared-types';
import { META_GRAPH } from '../constants/index.js';
import { metaGraphErrorOf } from '../functions/index.js';
import type { MetaFetch } from '../types/index.js';

/**
 * Dünner Client für GET-Aufrufe der Graph API. Der Token geht nur im
 * Authorization-Header mit, nie in die URL; sonst stünde er in jedem Log.
 */
export class MetaGraphClient {
  constructor(private readonly fetcher: MetaFetch = fetch) {}

  async get<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    token: Nullable<string> = null,
  ): Promise<T> {
    const url = new URL(`${META_GRAPH.BASE_URL}/${META_GRAPH.VERSION}/${path}`);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const headers: Record<string, string> = {};
    if (token !== null) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await this.fetcher(url, { headers });
    const body = await response.text();
    if (!response.ok) {
      throw metaGraphErrorOf(response.status, body);
    }
    return JSON.parse(body) as T;
  }
}
