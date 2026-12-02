import { hashtagsOf } from './hashtags-of.function.js';
import { localTimeOf } from './local-time-of.function.js';
import { patternBucketOf } from './pattern-bucket-of.function.js';
import { patternsOf } from './patterns-of.function.js';
import { textLengthStepOf } from './text-length-step-of.function.js';

describe('report patterns', () => {
  it('reads weekday and hour in Berlin time', () => {
    // Sonntag 23:30 UTC ist im November Montag 00:30 in Berlin
    expect(localTimeOf(new Date('2026-11-01T23:30:00Z'))).toEqual({
      weekday: 1,
      hour: 0,
    });
    // im Juli gilt Sommerzeit, UTC+2
    expect(localTimeOf(new Date('2026-07-15T16:00:00Z'))).toEqual({
      weekday: 3,
      hour: 18,
    });
  });

  it('finds each hashtag once, lower case, with umlauts and digits', () => {
    expect(
      hashtagsOf('Clip #Warhammer #rogue_trader #warhammer #Spaß #40k'),
    ).toEqual(['warhammer', 'rogue_trader', 'spaß', '40k']);
    expect(hashtagsOf(null)).toEqual([]);
  });

  it('puts texts into length steps', () => {
    expect(textLengthStepOf(null)).toBe('0-49');
    expect(textLengthStepOf('x'.repeat(50))).toBe('50-99');
    expect(textLengthStepOf('x'.repeat(450))).toBe('400+');
  });

  it('averages only measured values and takes the median', () => {
    expect(patternBucketOf('1', [10, null, 30, 20])).toEqual({
      key: '1',
      posts: 4,
      measured: 3,
      average: 20,
      median: 20,
    });
    expect(patternBucketOf('2', [10, 40])).toMatchObject({ median: 25 });
    expect(patternBucketOf('3', [null])).toEqual({
      key: '3',
      posts: 1,
      measured: 0,
      average: null,
      median: null,
    });
  });

  it('always lists every weekday and hour and drops rare hashtags', () => {
    const monday = new Date('2026-11-02T17:00:00Z');
    const entry = (caption: string, value: number) => {
      return { post: { published_at: monday, caption }, value };
    };

    const patterns = patternsOf([
      entry('#warhammer #rare', 100),
      entry('#warhammer', 200),
      entry('#Warhammer', 300),
    ]);

    expect(patterns.weekday).toHaveLength(7);
    expect(patterns.hour).toHaveLength(24);
    expect(patterns.weekday[0]).toMatchObject({
      key: '1',
      posts: 3,
      median: 200,
    });
    expect(patterns.hour[18]).toMatchObject({ key: '18', posts: 3 });
    expect(patterns.hashtag).toEqual([
      { key: '#warhammer', posts: 3, measured: 3, average: 200, median: 200 },
    ]);
    expect(patterns.text_length[0]).toMatchObject({ key: '0-49', posts: 3 });
  });
});
