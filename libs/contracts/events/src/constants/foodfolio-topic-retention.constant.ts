import { FoodfolioTopics } from './foodfolio-topics.constant.js';
import { TopicRetention } from './topic-retention.constant.js';

/** Stammdaten ändern sich selten; der Verlauf bleibt */
export const FOODFOLIO_TOPIC_RETENTION_MS: Readonly<Record<string, number>> =
  Object.fromEntries(
    Object.values(FoodfolioTopics).map((topic) => [
      topic,
      TopicRetention.UNLIMITED,
    ]),
  );
