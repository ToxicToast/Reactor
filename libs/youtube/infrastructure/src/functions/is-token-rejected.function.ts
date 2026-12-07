import { NotFoundError } from '@toxictoast/shared-kernel';
import { YOUTUBE_UPLOAD } from '../constants/index.js';
import type { GoogleOAuthFailure } from '../data/index.js';

/** kein gespeicherter Token oder invalid_grant: endgültig; alles andere später noch einmal */
export const isTokenRejected = (error: unknown): boolean => {
  if (error instanceof NotFoundError) {
    return true;
  }
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  return (
    (error as GoogleOAuthFailure).response?.data?.error ===
    YOUTUBE_UPLOAD.TOKEN_REJECTED_ERROR
  );
};
