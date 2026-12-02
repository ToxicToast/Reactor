import { defineDomainEvents } from '@toxictoast/shared-kernel';

export const InstagramAccountEvents = defineDomainEvents(
  'instagram.account',
  1,
  {
    CONNECTED: 'connected',
    DISCONNECTED: 'disconnected',
    REVOKED: 'revoked',
  },
);
