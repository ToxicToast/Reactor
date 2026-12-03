/** Fehler-Body der YouTube Data API */
export interface GoogleErrorBody {
  readonly error?: {
    readonly message?: string;
    readonly errors?: ReadonlyArray<{ readonly reason?: string }>;
  };
}

/** so wirft google-auth-library einen abgelehnten Refresh (GaxiosError) */
export interface GoogleOAuthFailure {
  readonly response?: {
    readonly data?: {
      readonly error?: string;
    };
  };
}
