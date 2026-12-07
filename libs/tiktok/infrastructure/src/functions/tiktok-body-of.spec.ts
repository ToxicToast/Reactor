import { tiktokBodyOf } from './tiktok-body-of.function.js';

describe('tiktokBodyOf', () => {
  it('keeps every digit of long video ids', () => {
    const body = tiktokBodyOf<{
      data: { publicaly_available_post_id: Array<string> };
    }>(
      '{"data":{"status":"PUBLISH_COMPLETE","publicaly_available_post_id":[7512345678901234567]}}',
    );

    expect(body.data.publicaly_available_post_id).toEqual([
      '7512345678901234567',
    ]);
  });

  it('leaves short numbers alone', () => {
    expect(
      tiktokBodyOf<{ create_time: number; view_count: number }>(
        '{"create_time":1733400000,"view_count":42}',
      ),
    ).toEqual({ create_time: 1733400000, view_count: 42 });
  });

  it('turns broken json into an empty object', () => {
    expect(tiktokBodyOf('<html>')).toEqual({});
  });
});
