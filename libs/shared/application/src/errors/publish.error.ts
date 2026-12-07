/** ein erwartbarer Fehler beim Veröffentlichen; retryable entscheidet über einen späteren Versuch */
export class PublishError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = 'PublishError';
  }
}
