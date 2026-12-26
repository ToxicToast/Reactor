import type { ExpiryNotices } from '../constants/index.js';

export type ExpiryNotice = (typeof ExpiryNotices)[keyof typeof ExpiryNotices];
