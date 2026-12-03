export const HTTP_STATUSES = {
  OK: 200,
  CREATED: 201,
  PARTIAL_CONTENT: 206,
  /** bei Google kein Redirect, sondern "Resume Incomplete" */
  RESUME_INCOMPLETE: 308,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  GONE: 410,
  TOO_MANY_REQUESTS: 429,
  SERVER_ERROR: 500,
} as const;
