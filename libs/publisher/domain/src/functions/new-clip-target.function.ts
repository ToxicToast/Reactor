import { ClipTargetStatuses } from '../constants/index.js';
import type { ClipTargetAnemic } from '../anemics/index.js';
import type { ClipTargetData } from '../data/index.js';

/** leere Texte werden null; ein frisches Ziel hat noch keinen Versuch */
export const newClipTarget = (data: ClipTargetData): ClipTargetAnemic => {
  return {
    platform: data.platform,
    status: ClipTargetStatuses.PENDING,
    title: data.title?.trim() || null,
    caption: data.caption?.trim() || null,
    privacy: data.privacy,
    remote_id: null,
    post_remote_id: null,
    attempts: 0,
    next_attempt_at: null,
    lease_expires_at: null,
    last_error: null,
    published_at: null,
  };
};
