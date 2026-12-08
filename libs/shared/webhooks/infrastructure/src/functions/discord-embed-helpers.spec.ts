import { webhookDeliveryAnemic } from '@toxictoast/shared-webhooks-application/testing';
import { countField } from './count-field.function.js';
import { discordEmbed } from './discord-embed.function.js';
import { formatDate } from './format-date.function.js';
import { formatDateTime } from './format-date-time.function.js';
import { formatDuration } from './format-duration.function.js';
import { optionalText } from './optional-text.function.js';

describe('discord embed helpers', () => {
  it('colors the embed and reads the payload', () => {
    const render = discordEmbed(0x123456, (payload) => {
      return { title: payload.string('title') };
    });

    expect(
      render(
        webhookDeliveryAnemic('delivery-1', { payload: { title: 'Hallo' } }),
      ),
    ).toEqual({ color: 0x123456, title: 'Hallo' });
  });

  it('formats counts, dates and durations in german', () => {
    expect(countField('Nachrichten', 1234)).toEqual({
      name: 'Nachrichten',
      value: '1.234',
      inline: true,
    });
    expect(formatDate(new Date('2025-03-01T10:00:00.000Z'))).toBe(
      '1. März 2025',
    );
    expect(formatDateTime(new Date('2026-12-07T18:30:00.000Z'))).toBe(
      '07.12.2026, 19:30',
    );
    expect(formatDuration(9300)).toBe('2 h 35 min');
    expect(formatDuration(600)).toBe('10 min');
  });

  it('drops empty texts', () => {
    expect(optionalText('  ')).toBeUndefined();
    expect(optionalText(' GG ')).toBe('GG');
  });
});
