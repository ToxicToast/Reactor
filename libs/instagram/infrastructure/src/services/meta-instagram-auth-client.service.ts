import type {
  InstagramAuthClient,
  InstagramAuthorization,
} from '@toxictoast/instagram-application';
import { ValidationError, type Clock } from '@toxictoast/shared-kernel';
import {
  INSTAGRAM_INFRASTRUCTURE_MESSAGES,
  META_GRAPH,
  META_GRAPH_FIELDS,
  META_GRAPH_PARAMS,
  META_GRAPH_PATHS,
} from '../constants/index.js';
import type {
  MetaAccessToken,
  MetaBusiness,
  MetaGraphList,
  MetaInstagramUser,
  MetaPage,
  MetaPermission,
} from '../data/index.js';
import {
  grantedScopesOf,
  instagramPageOf,
  profileFromGraph,
  uniquePagesOf,
} from '../functions/index.js';
import type { InstagramConfig } from '../interfaces/index.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

/**
 * Code → kurzlebiger User-Token → langlebiger User-Token → Page-Token der
 * einen Seite mit Instagram-Konto. Seiten kommen über die eigene Rolle
 * (/me/accounts) und über Business-Portfolios (owned_pages). Gespeichert
 * wird nur der Page-Token; aus einem langlebigen User-Token läuft er nicht ab.
 */
export class MetaInstagramAuthClient implements InstagramAuthClient {
  constructor(
    private readonly config: InstagramConfig,
    private readonly graph: MetaGraphClient,
    private readonly clock: Clock,
  ) {}

  authorizationUrl(
    state: string,
    redirectUri: string,
    scopes: ReadonlyArray<string>,
  ): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: redirectUri,
      state,
      response_type: META_GRAPH_PARAMS.RESPONSE_TYPE_CODE,
      scope: scopes.join(META_GRAPH.SCOPE_SEPARATOR),
    });
    return `${META_GRAPH.DIALOG_URL}/${META_GRAPH.VERSION}/${META_GRAPH_PATHS.LOGIN_DIALOG}?${params.toString()}`;
  }

  async exchangeCode(
    code: string,
    redirectUri: string,
  ): Promise<InstagramAuthorization> {
    const userToken = await this.userToken(code, redirectUri);
    const longLived = await this.accessToken({
      grant_type: META_GRAPH_PARAMS.GRANT_TYPE_EXCHANGE,
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      fb_exchange_token: userToken,
    });

    const permissions = await this.graph.get<MetaGraphList<MetaPermission>>(
      META_GRAPH_PATHS.PERMISSIONS,
      {},
      longLived,
    );
    const page = instagramPageOf(await this.pages(longLived));
    const pageId = page.id ?? '';
    const pageToken =
      page.access_token ?? (await this.pageToken(pageId, longLived));

    const user = await this.graph.get<MetaInstagramUser>(
      page.instagram_business_account?.id ?? '',
      { fields: META_GRAPH_FIELDS.ACCOUNT.join(META_GRAPH.FIELD_SEPARATOR) },
      pageToken,
    );

    return {
      profile: profileFromGraph(user),
      page_id: pageId,
      token: {
        access_token: pageToken,
        refresh_token: null,
        scopes: grantedScopesOf(permissions.data ?? []),
        expires_in: null,
        obtained_at: this.clock.now(),
      },
    };
  }

  private async pages(token: string): Promise<Array<MetaPage>> {
    const own = await this.graph.get<MetaGraphList<MetaPage>>(
      META_GRAPH_PATHS.ACCOUNTS,
      { fields: META_GRAPH_FIELDS.PAGES.join(META_GRAPH.FIELD_SEPARATOR) },
      token,
    );
    const businesses = await this.graph.get<MetaGraphList<MetaBusiness>>(
      META_GRAPH_PATHS.BUSINESSES,
      { fields: META_GRAPH_FIELDS.BUSINESSES.join(META_GRAPH.FIELD_SEPARATOR) },
      token,
    );

    const pages: Array<MetaPage> = [...(own.data ?? [])];
    for (const business of businesses.data ?? []) {
      if (!business.id) {
        continue;
      }
      const owned = await this.graph.get<MetaGraphList<MetaPage>>(
        `${business.id}/${META_GRAPH_PATHS.OWNED_PAGES}`,
        {
          fields: META_GRAPH_FIELDS.OWNED_PAGES.join(
            META_GRAPH.FIELD_SEPARATOR,
          ),
        },
        token,
      );
      pages.push(...(owned.data ?? []));
    }
    return uniquePagesOf(pages);
  }

  private async pageToken(pageId: string, token: string): Promise<string> {
    const page = await this.graph.get<MetaPage>(
      pageId,
      { fields: META_GRAPH_FIELDS.PAGE_TOKEN.join(META_GRAPH.FIELD_SEPARATOR) },
      token,
    );
    if (!page.access_token) {
      throw new ValidationError(
        INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_PAGE_TOKEN,
      );
    }
    return page.access_token;
  }

  private async userToken(code: string, redirectUri: string): Promise<string> {
    try {
      return await this.accessToken({
        client_id: this.config.clientId,
        redirect_uri: redirectUri,
        client_secret: this.config.clientSecret,
        code,
      });
    } catch {
      throw new ValidationError(
        INSTAGRAM_INFRASTRUCTURE_MESSAGES.CODE_REJECTED,
      );
    }
  }

  private async accessToken(
    params: Readonly<Record<string, string>>,
  ): Promise<string> {
    const response = await this.graph.get<MetaAccessToken>(
      META_GRAPH_PATHS.ACCESS_TOKEN,
      params,
    );
    if (!response.access_token) {
      throw new ValidationError(
        INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_ACCESS_TOKEN,
      );
    }
    return response.access_token;
  }
}
