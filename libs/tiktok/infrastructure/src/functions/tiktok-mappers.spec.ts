import { isTokenDue } from './is-token-due.function.js';
import { profileFromApi } from './profile-from-api.function.js';
import { scopesOf } from './scopes-of.function.js';
import { videoFromApi } from './video-from-api.function.js';

const OBTAINED = new Date('2026-12-01T12:00:00Z');

describe('tiktok mappers', () => {
  it('maps a user, empty display name becomes null', () => {
    expect(
      profileFromApi({
        open_id: 'open-1',
        username: 'toxictoast',
        display_name: '',
        follower_count: 120,
      }),
    ).toEqual({
      open_id: 'open-1',
      username: 'toxictoast',
      display_name: null,
      followers: 120,
      video_count: null,
    });
  });

  it('maps a video and falls back to the description', () => {
    expect(
      videoFromApi({
        id: '7311',
        title: '  ',
        video_description: 'Flamer im Einsatz',
        share_url: 'https://www.tiktok.com/@toxictoast/video/7311',
        create_time: 1764590400,
        duration: 42,
        view_count: 310,
        like_count: 12,
      }),
    ).toEqual({
      video_id: '7311',
      caption: 'Flamer im Einsatz',
      share_url: 'https://www.tiktok.com/@toxictoast/video/7311',
      published_at: new Date('2025-12-01T12:00:00Z'),
      duration_seconds: 42,
      views: 310,
      likes: 12,
      comments: null,
      shares: null,
    });
  });

  it('drops a video without link or time', () => {
    expect(videoFromApi({ id: '7311', create_time: 1764590400 })).toBeNull();
    expect(
      videoFromApi({ id: '7311', share_url: 'https://www.tiktok.com/x' }),
    ).toBeNull();
  });

  it('splits granted scopes', () => {
    expect(scopesOf('user.info.basic, video.list,')).toEqual([
      'user.info.basic',
      'video.list',
    ]);
    expect(scopesOf(undefined)).toEqual([]);
  });

  it('renews five minutes before the token expires', () => {
    const token = {
      access_token: 'act',
      refresh_token: 'rft',
      scopes: [],
      expires_in: 7200,
      obtained_at: OBTAINED,
    };

    expect(isTokenDue(token, new Date('2026-12-01T13:54:59Z'))).toBe(false);
    expect(isTokenDue(token, new Date('2026-12-01T13:55:00Z'))).toBe(true);
    expect(isTokenDue({ ...token, expires_in: null }, OBTAINED)).toBe(false);
  });
});
