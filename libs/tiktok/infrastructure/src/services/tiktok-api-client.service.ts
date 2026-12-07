import { HTTP_TIMEOUTS } from '@toxictoast/shared-types';
import {
  TIKTOK_API,
  TIKTOK_API_PARAMS,
  TIKTOK_API_PATHS,
} from '../constants/index.js';
import type { TikTokApiResponse, TikTokTokenResponse } from '../data/index.js';
import {
  tiktokApiErrorOf,
  tiktokBodyOf,
  tiktokOAuthErrorOf,
} from '../functions/index.js';
import type { TikTokFetch } from '../types/index.js';

/**
 * Dünner Client für die TikTok API. Der Token geht nur im
 * Authorization-Header mit, nie in die URL; sonst stünde er in jedem Log.
 */
export class TikTokApiClient {
  constructor(private readonly fetcher: TikTokFetch = fetch) {}

  get<T>(
    path: string,
    fields: ReadonlyArray<string>,
    token: string,
  ): Promise<T> {
    return this.call<T>(this.urlOf(path, fields), {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  post<T>(
    path: string,
    fields: ReadonlyArray<string>,
    body: object,
    token: string,
  ): Promise<T> {
    return this.call<T>(this.urlOf(path, fields), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': TIKTOK_API.JSON_CONTENT_TYPE,
      },
      body: JSON.stringify(body),
    });
  }

  /** Code-Tausch und Refresh; Fehler stehen hier als error/error_description im Body */
  async token(
    params: Readonly<Record<string, string>>,
  ): Promise<TikTokTokenResponse> {
    const response = await this.fetcher(
      new URL(`${TIKTOK_API.BASE_URL}/${TIKTOK_API_PATHS.TOKEN}`),
      {
        method: 'POST',
        headers: { 'Content-Type': TIKTOK_API.FORM_CONTENT_TYPE },
        body: new URLSearchParams(params).toString(),
        signal: AbortSignal.timeout(HTTP_TIMEOUTS.API_MS),
      },
    );
    const body = tiktokBodyOf<TikTokTokenResponse>(await response.text());
    if (!response.ok || body.error) {
      throw tiktokOAuthErrorOf(response.status, body);
    }
    return body;
  }

  /** Erfolg heißt: HTTP ok und error.code ist "ok" (oder fehlt) */
  private async call<T>(url: URL, init: RequestInit): Promise<T> {
    const response = await this.fetcher(url, {
      ...init,
      signal: AbortSignal.timeout(HTTP_TIMEOUTS.API_MS),
    });
    const body = tiktokBodyOf<TikTokApiResponse<T>>(await response.text());
    const code = body.error?.code;
    if (!response.ok || (code !== undefined && code !== TIKTOK_API.OK_CODE)) {
      throw tiktokApiErrorOf(response.status, body.error ?? null);
    }
    return body.data ?? ({} as T);
  }

  /** ohne Felder kein fields-Parameter; die Publish-Endpunkte kennen keinen */
  private urlOf(path: string, fields: ReadonlyArray<string>): URL {
    const url = new URL(`${TIKTOK_API.BASE_URL}/${path}`);
    if (fields.length > 0) {
      url.searchParams.set(
        TIKTOK_API_PARAMS.FIELDS,
        fields.join(TIKTOK_API.FIELD_SEPARATOR),
      );
    }
    return url;
  }
}
