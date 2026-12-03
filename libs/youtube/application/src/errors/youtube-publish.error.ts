/** ein erwartbarer Fehler beim Hochladen; retryable entscheidet über einen späteren Versuch */
export class YouTubePublishError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = 'YouTubePublishError';
  }
}
