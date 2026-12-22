/** Fehlerantwort von Open Food Facts, außer "unbekannte EAN" */
export class OpenFoodFactsApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'OpenFoodFactsApiError';
  }
}
