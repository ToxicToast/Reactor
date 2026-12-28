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
} as const satisfies Record<string, McpEntity>;
