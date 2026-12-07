import { PublisherTopics } from './publisher-topics.constant.js';
import { TopicRetention } from './topic-retention.constant.js';

/** wann was veröffentlicht wurde, bleibt dauerhaft nachvollziehbar */
export const PUBLISHER_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(PublisherTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
