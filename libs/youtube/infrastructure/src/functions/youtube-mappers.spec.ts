import { ValidationError } from '@toxictoast/shared-kernel';
import { apiDateOf } from './api-date-of.function.js';
import { channelProfileFromApi } from './channel-profile-from-api.function.js';
import { countOf } from './count-of.function.js';
import { durationSecondsOf } from './duration-seconds-of.function.js';
import { uploadsPlaylistOf } from './uploads-playlist-of.function.js';
import { videoFromApi } from './video-from-api.function.js';

describe('youtube mappers', () => {
  describe('countOf', () => {
    it('parses counters', () => {
      expect(countOf('490')).toBe(490);
    });

    it('returns null for missing or unreadable counters', () => {
      expect(countOf(undefined)).toBeNull();
      expect(countOf(null)).toBeNull();
      expect(countOf('abc')).toBeNull();
    });
  });

  describe('durationSecondsOf', () => {
    it('parses minutes and seconds', () => {
      expect(durationSecondsOf('PT15M51S')).toBe(951);
    });

    it('parses days and hours', () => {
      expect(durationSecondsOf('P1DT2H3M4S')).toBe(93784);
    });

    it('parses live streams as zero', () => {
      expect(durationSecondsOf('P0D')).toBe(0);
    });

    it('returns null for missing or invalid durations', () => {
      expect(durationSecondsOf(undefined)).toBeNull();
      expect(durationSecondsOf('15:51')).toBeNull();
    });
  });

  describe('channelProfileFromApi', () => {
    it('maps the channel', () => {
      expect(
        channelProfileFromApi({
          id: 'UCabcdefghijklmnopqrstuv',
          snippet: { title: 'ToxicToast', customUrl: '@toxictoastttv' },
          statistics: { subscriberCount: '120', videoCount: '40' },
        }),
      ).toEqual({
        youtube_id: 'UCabcdefghijklmnopqrstuv',
        handle: '@toxictoastttv',
        title: 'ToxicToast',
        subscribers: 120,
        video_count: 40,
      });
    });

    it('hides the subscribers when the channel hides them', () => {
      expect(
        channelProfileFromApi({
          id: 'UCabcdefghijklmnopqrstuv',
          snippet: { title: 'ToxicToast' },
          statistics: { subscriberCount: '0', hiddenSubscriberCount: true },
        }).subscribers,
      ).toBeNull();
    });
  });

  describe('videoFromApi', () => {
    it('maps the video', () => {
      expect(
        videoFromApi({
          id: 'abc',
          snippet: { title: 'Clip', publishedAt: '2026-11-01T10:00:00Z' },
          contentDetails: { duration: 'PT1M5S' },
          statistics: { viewCount: '490', likeCount: '12' },
          status: { privacyStatus: 'public' },
        }),
      ).toEqual({
        video_id: 'abc',
        title: 'Clip',
        published_at: new Date('2026-11-01T10:00:00Z'),
        duration_seconds: 65,
        views: 490,
        likes: 12,
        comments: null,
      });
    });

    it('skips videos without id or publish date', () => {
      expect(
        videoFromApi({
          snippet: { title: 'Clip' },
          status: { privacyStatus: 'public' },
        }),
      ).toBeNull();
      expect(
        videoFromApi({
          id: 'abc',
          snippet: { title: 'Clip' },
          status: { privacyStatus: 'public' },
        }),
      ).toBeNull();
    });

    it.each([['private'], ['unlisted'], [undefined]])(
      'skips videos that are %p',
      (privacyStatus) => {
        expect(
          videoFromApi({
            id: 'abc',
            snippet: { title: 'Clip', publishedAt: '2026-11-01T10:00:00Z' },
            status: { privacyStatus },
          }),
        ).toBeNull();
      },
    );
  });

  describe('uploadsPlaylistOf', () => {
    it('reads the uploads playlist', () => {
      expect(
        uploadsPlaylistOf({
          contentDetails: { relatedPlaylists: { uploads: 'UUabc' } },
        }),
      ).toBe('UUabc');
    });

    it('fails without uploads playlist', () => {
      expect(() => {
        return uploadsPlaylistOf({});
      }).toThrow(ValidationError);
    });
  });

  describe('apiDateOf', () => {
    it('formats as utc day', () => {
      expect(apiDateOf(new Date('2026-11-28T23:30:00Z'))).toBe('2026-11-28');
    });
  });
});
