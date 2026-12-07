/** Einordnung aus dem alten Publisher (src/instagram/errors.ts) */
export const META_PUBLISH_ERROR_CODES = {
  /** Drosselung und kurze Störungen; 9004: Video konnte nicht von der URL geladen werden */
  TRANSIENT: [1, 2, 4, 17, 32, 341, 613, 9004],
  /** Token, Berechtigungen, Format; 2207026: Videoformat nicht unterstützt */
  PERMANENT: [10, 100, 102, 190, 200, 803, 2207026],
} as const;
