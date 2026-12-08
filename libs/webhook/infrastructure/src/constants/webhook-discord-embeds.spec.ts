import { webhookDeliveryAnemic } from '@toxictoast/shared-webhooks-application/testing';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';
import { WEBHOOK_DISCORD_EMBEDS } from './webhook-discord-embeds.constant.js';

const render = (eventKey: string, payload: object) => {
  return WEBHOOK_DISCORD_EMBEDS[eventKey](
    webhookDeliveryAnemic('delivery-1', { event_key: eventKey, payload }),
  );
};

describe('WEBHOOK_DISCORD_EMBEDS', () => {
  it('announces a published blog post', () => {
    expect(
      render('blog.post.published', {
        title: 'Der Blog ist zurück',
        excerpt: 'Ein Lebenszeichen',
        reading_time: 4,
      }),
    ).toEqual({
      color: SERVICE_DISCORD_COLORS.BLOG,
      title: '📝 Neuer Beitrag: Der Blog ist zurück',
      description: 'Ein Lebenszeichen',
      fields: [{ name: 'Lesezeit', value: '4 min', inline: true }],
    });
  });

  it('shows a comment waiting for review with the moderation note', () => {
    expect(
      render('blog.comment.marked_for_review', {
        content: 'Toller Beitrag!',
        moderation_note: null,
      }),
    ).toMatchObject({
      title: '👀 Kommentar wartet auf Freigabe',
      description: 'Toller Beitrag!',
      fields: [{ name: 'Notiz der Moderation', value: '–', inline: false }],
    });
  });

  it('lists every target of a clip with its error', () => {
    expect(
      render('publisher.clip.target_failed', {
        filename: 'boss.mp4',
        targets: [
          { platform: 'youtube', status: 'published', last_error: null },
          { platform: 'tiktok', status: 'failed', last_error: 'timeout' },
        ],
      }).fields,
    ).toEqual([
      { name: 'YouTube', value: 'veröffentlicht', inline: false },
      { name: 'TikTok', value: 'fehlgeschlagen: timeout', inline: false },
    ]);
  });

  it('warns when a platform revokes the access', () => {
    expect(
      render('instagram.account.revoked', { username: 'toxictoast' }),
    ).toMatchObject({
      color: SERVICE_DISCORD_COLORS.ACCOUNT,
      title: '⛔ Instagram-Zugriff widerrufen: toxictoast',
    });
  });

  it('reports a banned ip with its level', () => {
    const embed = render('security.ip.banned', {
      ip: '203.0.113.7',
      level: 2,
      failed_attempts: 12,
      banned_until: '2026-12-07T18:30:00.000Z',
    });

    expect(embed.title).toBe('🔨 IP gesperrt: 203.0.113.7');
    expect(embed.fields?.[2]).toEqual({
      name: 'Gesperrt bis',
      value: '07.12.2026, 19:30',
      inline: true,
    });
  });

  it('names the events of a new webhook without its url', () => {
    expect(
      render('webhook.created', {
        events: ['blog.post.*', 'twitch.*'],
        description: null,
        format: 'discord',
      }),
    ).toEqual({
      color: SERVICE_DISCORD_COLORS.WEBHOOK,
      title: '🪝 Webhook angelegt',
      description: undefined,
      fields: [
        { name: 'Events', value: 'blog.post.*, twitch.*', inline: false },
        { name: 'Format', value: 'discord', inline: true },
      ],
    });
  });
});
