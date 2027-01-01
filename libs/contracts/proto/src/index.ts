import { join } from 'node:path';

export const PROTO_ROOT = __dirname;

/* --------------------- */

export const BLOG_PACKAGE = 'blog.v1';

export const BLOG_PROTO_FILES = [
  'blog/v1/tag.proto',
  'blog/v1/category.proto',
  'blog/v1/media.proto',
  'blog/v1/post.proto',
  'blog/v1/comment.proto',
].map((file) => join(PROTO_ROOT, file));

/* --------------------- */

export const SECURITY_PACKAGE = 'security.v1';

export const SECURITY_PROTO_FILES = ['security/v1/ban.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const AUDIT_PACKAGE = 'audit.v1';

export const AUDIT_PROTO_FILES = ['audit/v1/audit.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const TWITCH_BOT_PACKAGE = 'twitch_bot.v1';

export const TWITCH_BOT_PROTO_FILES = ['twitch_bot/v1/twitch_bot.proto'].map(
  (file) => join(PROTO_ROOT, file),
);

/* --------------------- */

export const TWITCH_PACKAGE = 'twitch.v1';

export const TWITCH_PROTO_FILES = ['twitch/v1/twitch.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const SHORTENER_PACKAGE = 'shortener.v1';

export const SHORTENER_PROTO_FILES = ['shortener/v1/link.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const PUBLISHER_PACKAGE = 'publisher.v1';

export const PUBLISHER_PROTO_FILES = [
  'publisher/v1/social_post.proto',
  'publisher/v1/report.proto',
  'publisher/v1/publishing.proto',
].map((file) => join(PROTO_ROOT, file));

/* --------------------- */

export const YOUTUBE_PACKAGE = 'youtube.v1';

export const YOUTUBE_PROTO_FILES = ['youtube/v1/youtube.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const INSTAGRAM_PACKAGE = 'instagram.v1';

export const INSTAGRAM_PROTO_FILES = ['instagram/v1/instagram.proto'].map(
  (file) => join(PROTO_ROOT, file),
);

/* --------------------- */

export const TIKTOK_PACKAGE = 'tiktok.v1';

export const TIKTOK_PROTO_FILES = ['tiktok/v1/tiktok.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const WEBHOOK_PACKAGE = 'webhook.v1';

export const WEBHOOK_PROTO_FILES = ['webhook/v1/webhook.proto'].map((file) =>
  join(PROTO_ROOT, file),
);

/* --------------------- */

export const FOODFOLIO_PACKAGE = 'foodfolio.v1';

export const FOODFOLIO_PROTO_FILES = [
  'foodfolio/v1/warehouse.proto',
  'foodfolio/v1/company.proto',
  'foodfolio/v1/packaging.proto',
  'foodfolio/v1/category.proto',
  'foodfolio/v1/location.proto',
  'foodfolio/v1/item.proto',
  'foodfolio/v1/item_detail.proto',
  'foodfolio/v1/shopping.proto',
].map((file) => join(PROTO_ROOT, file));

/* --------------------- */

export const OPENFOODFACTS_PACKAGE = 'openfoodfacts.v1';

export const OPENFOODFACTS_PROTO_FILES = [
  'openfoodfacts/v1/openfoodfacts.proto',
].map((file) => join(PROTO_ROOT, file));

/* --------------------- */

export const BRING_PACKAGE = 'bring.v1';

export const BRING_PROTO_FILES = ['bring/v1/bring.proto'].map((file) =>
  join(PROTO_ROOT, file),
);
