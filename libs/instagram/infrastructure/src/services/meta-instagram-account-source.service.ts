import type {
  InstagramAccountSource,
  InstagramProfile,
} from '@toxictoast/instagram-application';
import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import { META_GRAPH, META_GRAPH_FIELDS } from '../constants/index.js';
import type { MetaInstagramUser } from '../data/index.js';
import { profileFromGraph } from '../functions/index.js';
import type { InstagramConnection } from './instagram-connection.service.js';
import type { MetaGraphClient } from './meta-graph-client.service.js';

export class MetaInstagramAccountSource implements InstagramAccountSource {
  constructor(
    private readonly connection: InstagramConnection,
    private readonly graph: MetaGraphClient,
  ) {}

  async profile(account: InstagramAccountAnemic): Promise<InstagramProfile> {
    const user = await this.graph.get<MetaInstagramUser>(
      account.instagram_id,
      { fields: META_GRAPH_FIELDS.ACCOUNT.join(META_GRAPH.FIELD_SEPARATOR) },
      await this.connection.pageToken(account),
    );
    return profileFromGraph(user);
  }
}
