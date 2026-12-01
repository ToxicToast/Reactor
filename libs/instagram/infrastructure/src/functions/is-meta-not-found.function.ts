import { META_ERROR_CODES } from '../constants/index.js';
import { MetaGraphError } from '../errors/index.js';

/** gelöschter oder fremder Beitrag; alles andere ist ein echter Fehler und wirft */
export const isMetaNotFound = (error: unknown): boolean => {
  if (!(error instanceof MetaGraphError)) {
    return false;
  }
  if (error.code === META_ERROR_CODES.OBJECT_NOT_FOUND) {
    return true;
  }
  return (
    error.code === META_ERROR_CODES.INVALID_PARAMETER &&
    error.subcode === META_ERROR_CODES.UNSUPPORTED_GET_SUBCODE
  );
};
