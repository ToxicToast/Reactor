import type {
  InstagramMedia,
  InstagramMediaSource,
} from '@toxictoast/instagram-application';
import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import {
  META_GRAPH,
  META_GRAPH_FIELDS,
  META_GRAPH_PATHS,
} from '../constants/index.js';
import type { MetaGraphList, MetaMedia } from '../data/index.js';
import { isMetaNotFound, mediaFromGraph } from '../functions/index.js';
import type { InstagramConnection } from './instagram-connection.service.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

export class MetaInstagramMediaSource implements InstagramMediaSource {
  constructor(
    private readonly connection: InstagramConnection,
    private readonly graph: MetaGraphClient,
  ) {}

  async listMediaIds(account: InstagramAccountAnemic): Promise<Array<string>> {
    const token = await this.connection.pageToken(account);
    const ids: Array<string> = [];
    let after: string | undefined;
    do {
      const params: Record<string, string> = {
        fields: META_GRAPH_FIELDS.MEDIA_IDS.join(META_GRAPH.FIELD_SEPARATOR),
      };
      if (after) {
        params['after'] = after;
      }
      const page = await this.graph.get<MetaGraphList<MetaMedia>>(
        `${account.instagram_id}/${META_GRAPH_PATHS.MEDIA}`,
        params,
        token,
      );
      for (const media of page.data ?? []) {
        if (media.id) {
          ids.push(media.id);
        }
      }
      after = page.paging?.next ? page.paging.cursors?.after : undefined;
    } while (after);
    return ids;
  }

  /** jeder Beitrag einzeln: nur bei direkter Abfrage liefert Meta like_count */
  async media(
    account: InstagramAccountAnemic,
    ids: ReadonlyArray<string>,
  ): Promise<Array<InstagramMedia>> {
    const token = await this.connection.pageToken(account);
    const media: Array<InstagramMedia> = [];
    for (const id of ids) {
      const found = await this.read(id, token);
      if (found) {
        media.push(found);
      }
    }
    return media;
  }

  private async read(
    id: string,
    token: string,
  ): Promise<InstagramMedia | null> {
    try {
      return mediaFromGraph(
        await this.graph.get<MetaMedia>(
          id,
          { fields: META_GRAPH_FIELDS.MEDIA.join(META_GRAPH.FIELD_SEPARATOR) },
          token,
        ),
      );
    } catch (error: unknown) {
      if (isMetaNotFound(error)) {
        return null;
      }
      throw error;
    }
  }
}
