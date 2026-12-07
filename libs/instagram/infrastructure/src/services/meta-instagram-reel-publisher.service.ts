import {
  InstagramContainerStates,
  type InstagramContainerStatus,
  type InstagramReelPublisher,
} from '@toxictoast/instagram-application';
import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import { PublishError } from '@toxictoast/shared-application';
import { wait, type Sleep } from '@toxictoast/shared-system';
import type { Nullable } from '@toxictoast/shared-types';
import {
  INSTAGRAM_INFRASTRUCTURE_MESSAGES,
  INSTAGRAM_PUBLISHING,
  META_CONTAINER_STATUS_CODES,
  META_GRAPH,
  META_GRAPH_FIELDS,
  META_GRAPH_PARAMS,
  META_GRAPH_PATHS,
} from '../constants/index.js';
import type { MetaContainer, MetaCreated } from '../data/index.js';
import { instagramPublishErrorOf } from '../functions/index.js';
import type { InstagramConnection } from './instagram-connection.service.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

/** Reel in drei Schritten wie im alten Publisher: Container, Verarbeitung, Veröffentlichung */
export class MetaInstagramReelPublisher implements InstagramReelPublisher {
  constructor(
    private readonly connection: InstagramConnection,
    private readonly graph: MetaGraphClient,
    private readonly sleep: Sleep = wait,
  ) {}

  async createContainer(
    account: InstagramAccountAnemic,
    mediaUrl: string,
    caption: Nullable<string>,
  ): Promise<string> {
    return this.guarded(async () => {
      const params: Record<string, string> = {
        media_type: META_GRAPH_PARAMS.MEDIA_TYPE_REELS,
        video_url: mediaUrl,
      };
      if (caption) {
        params['caption'] = caption;
      }
      const created = await this.graph.post<MetaCreated>(
        `${account.instagram_id}/${META_GRAPH_PATHS.MEDIA}`,
        params,
        await this.connection.pageToken(account),
      );
      return this.idOf(
        created,
        INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_CONTAINER_ID,
      );
    });
  }

  async waitForContainer(
    account: InstagramAccountAnemic,
    containerId: string,
  ): Promise<InstagramContainerStatus> {
    return this.guarded(async () => {
      const token = await this.connection.pageToken(account);
      let polls = 0;
      while (polls < INSTAGRAM_PUBLISHING.POLL_ATTEMPTS) {
        if (polls > 0) {
          await this.sleep(INSTAGRAM_PUBLISHING.POLL_INTERVAL_MS);
        }
        polls += 1;
        const container = await this.graph.get<MetaContainer>(
          containerId,
          {
            fields: META_GRAPH_FIELDS.CONTAINER_STATUS.join(
              META_GRAPH.FIELD_SEPARATOR,
            ),
          },
          token,
        );
        switch (container.status_code) {
          case META_CONTAINER_STATUS_CODES.FINISHED:
            return { state: InstagramContainerStates.FINISHED, detail: null };
          case META_CONTAINER_STATUS_CODES.PUBLISHED:
            return { state: InstagramContainerStates.PUBLISHED, detail: null };
          case META_CONTAINER_STATUS_CODES.ERROR:
          case META_CONTAINER_STATUS_CODES.EXPIRED:
            return {
              state: InstagramContainerStates.FAILED,
              detail: container.status ?? container.status_code,
            };
        }
      }
      throw new PublishError(
        `${INSTAGRAM_INFRASTRUCTURE_MESSAGES.PROCESSING_TIMEOUT} ${polls} polls (${containerId})`,
        true,
      );
    });
  }

  async publishContainer(
    account: InstagramAccountAnemic,
    containerId: string,
  ): Promise<string> {
    return this.guarded(async () => {
      const published = await this.graph.post<MetaCreated>(
        `${account.instagram_id}/${META_GRAPH_PATHS.MEDIA_PUBLISH}`,
        { creation_id: containerId },
        await this.connection.pageToken(account),
      );
      return this.idOf(
        published,
        INSTAGRAM_INFRASTRUCTURE_MESSAGES.NO_MEDIA_ID,
      );
    });
  }

  private idOf(created: MetaCreated, missing: string): string {
    if (!created.id) {
      throw new PublishError(missing, true);
    }
    return created.id;
  }

  /** jeder Fehler wird zu PublishError mit passender Einordnung */
  private async guarded<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error: unknown) {
      throw instagramPublishErrorOf(error);
    }
  }
}
