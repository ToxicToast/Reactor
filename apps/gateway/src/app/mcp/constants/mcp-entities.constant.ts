import type { McpEntity } from '../interfaces/index.js';

export const MCP_ENTITIES = {
  FOODFOLIO_WAREHOUSE: {
    prefix: 'foodfolio_warehouse',
    singular: 'shop (warehouse) where food is bought',
    plural: 'shops (warehouses)',
  },
  FOODFOLIO_COMPANY: {
    prefix: 'foodfolio_company',
    singular: 'brand (company)',
    plural: 'brands (companies)',
  },
  FOODFOLIO_PACKAGING: {
    prefix: 'foodfolio_packaging',
    singular: 'packaging type, e.g. can or bottle',
    plural: 'packaging types',
  },
  FOODFOLIO_CATEGORY: {
    prefix: 'foodfolio_category',
    singular: 'food category',
    plural: 'food categories',
  },
  FOODFOLIO_LOCATION: {
    prefix: 'foodfolio_location',
    singular: 'storage location',
    plural: 'storage locations',
  },
  FOODFOLIO_ITEM: {
    prefix: 'foodfolio_item',
    singular: 'item (a product like "Cola" with its variants)',
    plural: 'items',
  },
  FOODFOLIO_VARIANT: {
    prefix: 'foodfolio_variant',
    singular: 'variant of an item (size, brand, packaging, barcodes)',
    plural: 'variants',
  },
  FOODFOLIO_STOCK: {
    prefix: 'foodfolio_stock',
    singular: 'package in stock',
    plural: 'packages in stock',
  },
  FOODFOLIO_SHOPPING: {
    prefix: 'foodfolio_shopping',
    singular: 'shopping list entry',
    plural: 'shopping list entries',
  },
  OPENFOODFACTS_PRODUCT: {
    prefix: 'openfoodfacts_product',
    singular: 'Open Food Facts product',
    plural: 'Open Food Facts products',
  },
  BLOG_POST: {
    prefix: 'blog_post',
    singular: 'blog post',
    plural: 'blog posts',
  },
  BLOG_CATEGORY: {
    prefix: 'blog_category',
    singular: 'blog category',
    plural: 'blog categories',
  },
  BLOG_TAG: {
    prefix: 'blog_tag',
    singular: 'blog tag',
    plural: 'blog tags',
  },
  BLOG_COMMENT: {
    prefix: 'blog_comment',
    singular: 'blog comment',
    plural: 'blog comments',
  },
  BLOG_MEDIA: {
    prefix: 'blog_media',
    singular: 'blog image (media)',
    plural: 'blog images (media)',
  },
  SHORTENER_LINK: {
    prefix: 'shortener_link',
    singular: 'short link',
    plural: 'short links',
  },
  TWITCH_CHANNEL: {
    prefix: 'twitch_channel',
    singular: 'Twitch channel connected to the bot',
    plural: 'Twitch channels connected to the bot',
  },
  TWITCH_FRIEND: {
    prefix: 'twitch_friend',
    singular: 'friendly Twitch channel (for shoutouts)',
    plural: 'friendly Twitch channels',
  },
  TWITCH_CHAT: {
    prefix: 'twitch_chat',
    singular: 'Twitch chat message',
    plural: 'Twitch chat messages',
  },
  TWITCH_FOLLOW: {
    prefix: 'twitch_follow',
    singular: 'Twitch follow',
    plural: 'Twitch follows',
  },
  TWITCH_CLIP: {
    prefix: 'twitch_clip',
    singular: 'Twitch clip',
    plural: 'Twitch clips',
  },
  TWITCH_VIDEO: {
    prefix: 'twitch_video',
    singular: 'Twitch video (VOD)',
    plural: 'Twitch videos (VODs)',
  },
  TWITCH_STATS_CHANNEL: {
    prefix: 'twitch_stats_channel',
    singular: 'Twitch channel with tracked statistics',
    plural: 'Twitch channels with tracked statistics',
  },
  TWITCH_STREAM: {
    prefix: 'twitch_stream',
    singular: 'Twitch stream (session)',
    plural: 'Twitch streams (sessions)',
  },
  TWITCH_LEADERBOARD: {
    prefix: 'twitch_leaderboard',
    singular: 'Twitch viewer leaderboard',
    plural: 'Twitch viewer leaderboards',
  },
  TWITCH_TIMELINE: {
    prefix: 'twitch_timeline',
    singular: 'Twitch metric timeline',
    plural: 'Twitch metric timelines',
  },
  TWITCH_REWARD: {
    prefix: 'twitch_reward',
    singular: 'Twitch channel point reward',
    plural: 'Twitch channel point rewards',
  },
  TWITCH_POLL: {
    prefix: 'twitch_poll',
    singular: 'Twitch poll',
    plural: 'Twitch polls',
  },
  YOUTUBE_CHANNEL: {
    prefix: 'youtube_channel',
    singular: 'connected YouTube channel',
    plural: 'connected YouTube channels',
  },
  INSTAGRAM_ACCOUNT: {
    prefix: 'instagram_account',
    singular: 'connected Instagram account',
    plural: 'connected Instagram accounts',
  },
  TIKTOK_ACCOUNT: {
    prefix: 'tiktok_account',
    singular: 'connected TikTok account',
    plural: 'connected TikTok accounts',
  },
  PUBLISHER_CLIP: {
    prefix: 'publisher_clip',
    singular: 'scheduled clip for social media',
    plural: 'scheduled clips',
  },
  REPORT_ACCOUNT: {
    prefix: 'report_account',
    singular: 'social account report',
    plural: 'social account reports',
  },
  REPORT_POST: {
    prefix: 'report_post',
    singular: 'social post report',
    plural: 'social post reports',
  },
  REPORT_PATTERN: {
    prefix: 'report_pattern',
    singular: 'posting pattern report',
    plural: 'posting pattern reports',
  },
  REPORT_CLIP: {
    prefix: 'report_clip',
    singular: 'clip report',
    plural: 'clip reports',
  },
  AUDIT_EVENT: {
    prefix: 'audit_event',
    singular: 'audit event',
    plural: 'audit events',
  },
  SECURITY_BAN: {
    prefix: 'security_ban',
    singular: 'banned ip address',
    plural: 'banned ip addresses',
  },
  WEBHOOK: {
    prefix: 'webhook',
    singular: 'webhook',
    plural: 'webhooks',
  },
  WEBHOOK_DELIVERY: {
    prefix: 'webhook_delivery',
    singular: 'webhook delivery',
    plural: 'webhook deliveries',
  },
  BRING_LIST: {
    prefix: 'bring_list',
    singular: 'Bring! shopping list',
    plural: 'Bring! shopping lists',
  },
} as const satisfies Record<string, McpEntity>;
