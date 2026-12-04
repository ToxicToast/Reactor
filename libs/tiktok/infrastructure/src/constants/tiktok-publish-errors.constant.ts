export const TIKTOK_PUBLISH_ERRORS = {
  /** error.code, bei dem ein späterer Versuch nichts ändert */
  PERMANENT_CODES: [
    'access_token_invalid',
    'scope_not_authorized',
    'invalid_param',
    'spam_risk_too_many_pending_share',
    'spam_risk_user_banned_from_posting',
  ],
  /** fail_reason, bei dem ein neuer Upload lohnt; alle anderen sind endgültig */
  RETRYABLE_FAIL_REASONS: ['internal'],
} as const;
