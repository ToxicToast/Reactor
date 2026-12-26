import { FoodfolioTopics } from './foodfolio-topics.constant.js';
import { TopicRetention } from './topic-retention.constant.js';

/** der Verlauf der Stammdaten bleibt dauerhaft */
export const FOODFOLIO_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(FoodfolioTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
