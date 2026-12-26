import { BlogTopics } from './blog-topics.constant.js';
import { FoodfolioTopics } from './foodfolio-topics.constant.js';
import { InstagramTopics } from './instagram-topics.constant.js';
import { PublisherTopics } from './publisher-topics.constant.js';
import { SecurityTopics } from './security-topics.constant.js';
import { ShortenerTopics } from './shortener-topics.constant.js';
import { SocialTopics } from './social-topics.constant.js';
import { TikTokTopics } from './tiktok-topics.constant.js';
import { TwitchStatsTopics } from './twitch-stats-topics.constant.js';
import { TwitchTopics } from './twitch-topics.constant.js';
import { WebhookTopics } from './webhook-topics.constant.js';
import { YouTubeTopics } from './youtube-topics.constant.js';

export const EVENT_TOPICS: ReadonlyArray<string> = [
  ...Object.values(BlogTopics),
  ...Object.values(SecurityTopics),
  ...Object.values(TwitchTopics),
  ...Object.values(TwitchStatsTopics),
  ...Object.values(WebhookTopics),
  ...Object.values(ShortenerTopics),
  ...Object.values(SocialTopics),
  ...Object.values(YouTubeTopics),
  ...Object.values(InstagramTopics),
  ...Object.values(TikTokTopics),
  ...Object.values(PublisherTopics),
  ...Object.values(FoodfolioTopics),
];
