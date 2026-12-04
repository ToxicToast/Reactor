/** Stückregeln laut Media Transfer Guide: 5–64 MB, das letzte bis 128 MB, unter 5 MB als Ganzes */
export const TIKTOK_UPLOAD = {
  SOURCE_FILE_UPLOAD: 'FILE_UPLOAD',
  /** unter dieser Größe in einem Stück; darüber Stücke dieser Größe, das letzte nimmt den Rest */
  CHUNK_SIZE: 10 * 1024 * 1024,
  /** Node-fetch verlangt das, um einen Stream als Body zu senden */
  DUPLEX: 'half',
  /** 30 × 10 s = 5 Minuten; die Status-API erlaubt 30 Abfragen pro Minute */
  POLL_INTERVAL_MS: 10_000,
  POLL_ATTEMPTS: 30,
} as const;
