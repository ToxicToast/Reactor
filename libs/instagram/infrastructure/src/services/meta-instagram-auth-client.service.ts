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
  MetaGraphList,
  MetaInstagramUser,
  MetaPage,
  MetaPermission,
} from '../data/index.js';
import {
  grantedScopesOf,
  instagramPageOf,
  profileFromGraph,
} from '../functions/index.js';
import type { InstagramConfig } from '../interfaces/index.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

/**
 * Code → kurzlebiger User-Token → langlebiger User-Token → Page-Token der
 * einen Seite mit Instagram-Konto. Gespeichert wird nur der Page-Token.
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
    const pages = await this.graph.get<MetaGraphList<MetaPage>>(
      META_GRAPH_PATHS.ACCOUNTS,
      { fields: META_GRAPH_FIELDS.PAGES.join(META_GRAPH.FIELD_SEPARATOR) },
      longLived,
    );
    const page = instagramPageOf(pages.data ?? []);
    const pageToken = page.access_token ?? '';
    const instagramId = page.instagram_business_account?.id ?? '';

    const user = await this.graph.get<MetaInstagramUser>(
      instagramId,
      { fields: META_GRAPH_FIELDS.ACCOUNT.join(META_GRAPH.FIELD_SEPARATOR) },
      pageToken,
    );

    return {
      profile: profileFromGraph(user),
      page_id: page.id ?? '',
      token: {
        access_token: pageToken,
        refresh_token: null,
        scopes: grantedScopesOf(permissions.data ?? []),
        expires_in: null,
        obtained_at: this.clock.now(),
      },
    };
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
