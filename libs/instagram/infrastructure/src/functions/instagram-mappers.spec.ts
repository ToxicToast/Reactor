import { ValidationError } from '@toxictoast/shared-kernel';
import { MetaGraphError } from '../errors/index.js';
import { grantedScopesOf } from './granted-scopes-of.function.js';
import { insightsFromGraph } from './insights-from-graph.function.js';
import { instagramPageOf } from './instagram-page-of.function.js';
import { isMetaNotFound } from './is-meta-not-found.function.js';
import { mediaFromGraph } from './media-from-graph.function.js';
import { metaDateOf } from './meta-date-of.function.js';
import { metaGraphErrorOf } from './meta-graph-error-of.function.js';
import { profileFromGraph } from './profile-from-graph.function.js';

describe('instagram mappers', () => {
  it('reads meta timestamps without colon in the offset', () => {
    expect(metaDateOf('2019-09-26T22:36:43+0000')).toEqual(
      new Date('2019-09-26T22:36:43Z'),
    );
  });

  it('keeps only granted permissions', () => {
    expect(
      grantedScopesOf([
        { permission: 'pages_show_list', status: 'granted' },
        { permission: 'instagram_basic', status: 'granted' },
        { permission: 'instagram_manage_insights', status: 'declined' },
      ]),
    ).toEqual(['instagram_basic', 'pages_show_list']);
  });

  describe('instagramPageOf', () => {
    const page = (id: string, name: string, withInstagram: boolean) => {
      return {
        id,
        name,
        access_token: `token-${id}`,
        ...(withInstagram
          ? { instagram_business_account: { id: `ig-${id}` } }
          : {}),
      };
    };

    it('takes the one page with an instagram account', () => {
      expect(
        instagramPageOf([
          page('1', 'Privat', false),
          page('2', 'ToxicToast', true),
        ]).id,
      ).toBe('2');
    });

    it('refuses when no page has an instagram account', () => {
      expect(() => {
        return instagramPageOf([page('1', 'Privat', false)]);
      }).toThrow(ValidationError);
    });

    it('names the pages when more than one has an instagram account', () => {
      expect(() => {
        return instagramPageOf([
          page('1', 'Eins', true),
          page('2', 'Zwei', true),
        ]);
      }).toThrow('Eins, Zwei');
    });
  });

  it('maps the profile', () => {
    expect(
      profileFromGraph({
        id: '17841405822304914',
        username: 'toxictoastttv',
        followers_count: 80,
        media_count: 30,
      }),
    ).toEqual({
      instagram_id: '17841405822304914',
      username: 'toxictoastttv',
      name: null,
      followers: 80,
      media_count: 30,
    });
  });

  describe('mediaFromGraph', () => {
    it('maps the media', () => {
      expect(
        mediaFromGraph({
          id: '1',
          caption: 'Clip',
          media_product_type: 'REELS',
          permalink: 'https://www.instagram.com/reel/abc/',
          timestamp: '2026-11-20T18:00:00+0000',
          like_count: 5,
          comments_count: 1,
        }),
      ).toEqual({
        media_id: '1',
        product_type: 'REELS',
        caption: 'Clip',
        permalink: 'https://www.instagram.com/reel/abc/',
        published_at: new Date('2026-11-20T18:00:00Z'),
        likes: 5,
        comments: 1,
      });
    });

    it('keeps hidden likes as null', () => {
      expect(
        mediaFromGraph({
          id: '1',
          permalink: 'https://www.instagram.com/p/abc/',
          timestamp: '2026-11-20T18:00:00+0000',
        })?.likes,
      ).toBeNull();
    });

    it('skips media without permalink', () => {
      expect(
        mediaFromGraph({ id: '1', timestamp: '2026-11-20T18:00:00+0000' }),
      ).toBeNull();
    });
  });

  describe('insightsFromGraph', () => {
    it('maps reels insights', () => {
      expect(
        insightsFromGraph([
          { name: 'views', values: [{ value: 225 }] },
          { name: 'reach', values: [{ value: 180 }] },
          { name: 'saved', values: [{ value: 3 }] },
          { name: 'shares', values: [{ value: 2 }] },
          { name: 'ig_reels_avg_watch_time', values: [{ value: 3884 }] },
          {
            name: 'ig_reels_video_view_total_time',
            values: [{ value: 773056 }],
          },
        ]),
      ).toEqual({
        views: 225,
        reach: 180,
        saves: 3,
        shares: 2,
        avg_watch_time_ms: 3884,
        total_watch_time_ms: 773056,
        followers_gained: null,
      });
    });

    it('maps follows of feed posts to followers gained', () => {
      expect(
        insightsFromGraph([{ name: 'follows', values: [{ value: 4 }] }])
          ?.followers_gained,
      ).toBe(4);
    });

    it('returns null for an empty data set', () => {
      expect(insightsFromGraph([])).toBeNull();
    });
  });

  describe('meta errors', () => {
    it('reads code, subcode and message', () => {
      const error = metaGraphErrorOf(
        400,
        JSON.stringify({
          error: {
            message: 'Unsupported get request',
            code: 100,
            error_subcode: 33,
          },
        }),
      );

      expect(error).toMatchObject({
        status: 400,
        code: 100,
        subcode: 33,
        message: 'Unsupported get request',
      });
      expect(isMetaNotFound(error)).toBe(true);
    });

    it('treats other invalid parameters as real errors', () => {
      expect(
        isMetaNotFound(new MetaGraphError(400, 100, null, 'bad field')),
      ).toBe(false);
    });

    it('survives a body that is not json', () => {
      expect(metaGraphErrorOf(502, 'Bad Gateway').code).toBeNull();
    });
  });
});
