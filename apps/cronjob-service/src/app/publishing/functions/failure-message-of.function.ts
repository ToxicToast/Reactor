/** ohne Stacktrace; der publisher-service kürzt auf seine Höchstlänge */
export const failureMessageOf = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
};
