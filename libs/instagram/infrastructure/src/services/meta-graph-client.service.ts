import { HTTP_TIMEOUTS, type Nullable } from '@toxictoast/shared-types';
import { META_GRAPH } from '../constants/index.js';
import { metaGraphErrorOf } from '../functions/index.js';
import type { MetaFetch } from '../types/index.js';

/**
 * Dünner Client für die Graph API. Der Token geht nur im
 * Authorization-Header mit, nie in die URL; sonst stünde er in jedem Log.
 */
export class MetaGraphClient {
  constructor(private readonly fetcher: MetaFetch = fetch) {}

  async get<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    token: Nullable<string> = null,
  ): Promise<T> {
    const url = this.urlOf(path);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const headers: Record<string, string> = {};
    if (token !== null) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return this.read<T>(
      await this.fetcher(url, {
        headers,
        signal: AbortSignal.timeout(HTTP_TIMEOUTS.API_MS),
      }),
    );
  }

  /** Parameter als Formular im Body, nie in der URL */
  async post<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    token: string,
  ): Promise<T> {
    return this.read<T>(
      await this.fetcher(this.urlOf(path), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': META_GRAPH.FORM_CONTENT_TYPE,
        },
        body: new URLSearchParams(params).toString(),
        signal: AbortSignal.timeout(HTTP_TIMEOUTS.API_MS),
      }),
    );
  }

  private urlOf(path: string): URL {
    return new URL(`${META_GRAPH.BASE_URL}/${META_GRAPH.VERSION}/${path}`);
  }

  private async read<T>(response: Response): Promise<T> {
    const body = await response.text();
    if (!response.ok) {
      throw metaGraphErrorOf(response.status, body);
    }
    return JSON.parse(body) as T;
  }
}
