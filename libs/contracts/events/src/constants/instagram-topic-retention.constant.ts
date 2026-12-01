import { InstagramTopics } from './instagram-topics.constant.js';
import { TopicRetention } from './topic-retention.constant.js';

/** wie twitch.bot und youtube.channel: Verbinden und Trennen bleibt dauerhaft nachvollziehbar */
export const INSTAGRAM_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(InstagramTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
