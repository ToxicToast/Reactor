export const REPORT_PATTERNS = {
  /** Untergrenzen der Textlängen-Stufen in Zeichen; die letzte ist nach oben offen */
  TEXT_LENGTH_STEPS: [0, 50, 100, 200, 400],
  /** Hashtags mit weniger Beiträgen sagen nichts aus */
  MIN_HASHTAG_POSTS: 3,
  /** Buchstaben aller Sprachen, Ziffern und Unterstrich */
  HASHTAG: /#([\p{L}\p{N}_]+)/gu,
  HASHTAG_PREFIX: '#',
  OPEN_END: '+',
  RANGE_SEPARATOR: '-',
} as const;
