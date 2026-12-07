import { TIKTOK_UPLOAD } from '../constants/index.js';
import type { TikTokUploadChunk } from '../interfaces/index.js';

/** total_chunk_count = size / chunk_size abgerundet; das letzte Stück nimmt den Rest */
export const uploadChunksOf = (size: number): Array<TikTokUploadChunk> => {
  if (size < TIKTOK_UPLOAD.CHUNK_SIZE) {
    return [{ first: 0, last: size - 1 }];
  }
  const count = Math.floor(size / TIKTOK_UPLOAD.CHUNK_SIZE);
  return Array.from({ length: count }, (_, index) => {
    const first = index * TIKTOK_UPLOAD.CHUNK_SIZE;
    const last =
      index === count - 1 ? size - 1 : first + TIKTOK_UPLOAD.CHUNK_SIZE - 1;
    return { first, last };
  });
};
