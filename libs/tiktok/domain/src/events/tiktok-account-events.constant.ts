import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const TikTokAccountEvents = defineDomainEvents('tiktok.account', 1, {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  REVOKED: 'revoked',
});
