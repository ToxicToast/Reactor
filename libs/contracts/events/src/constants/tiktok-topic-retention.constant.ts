import { TikTokTopics } from './tiktok-topics.constant.js';
import { TopicRetention } from './topic-retention.constant.js';

/** wie instagram.account: Verbinden und Trennen bleibt dauerhaft nachvollziehbar */
export const TIKTOK_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(TikTokTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
