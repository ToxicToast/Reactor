export const YouTubeUploadStates = {
  /** Google hat Bytes bis next_offset - 1 bestätigt */
  INCOMPLETE: 'incomplete',
  /** der Upload war schon durch, z. B. Absturz vor dem Speichern der Video-ID */
  COMPLETE: 'complete',
  /** Session abgelaufen oder unbekannt; eine neue ist nötig */
  GONE: 'gone',
} as const;
