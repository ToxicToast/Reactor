import { TopicRetention } from './topic-retention.constant.js';
import { YouTubeTopics } from './youtube-topics.constant.js';

/** wie twitch.bot: Verbinden und Trennen eines Kanals bleibt dauerhaft nachvollziehbar */
export const YOUTUBE_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(YouTubeTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
