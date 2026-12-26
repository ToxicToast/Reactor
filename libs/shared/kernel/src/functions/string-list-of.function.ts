/** die Texte einer Liste; ist es keine Liste, kommt eine leere zurück */
export const stringListOf = (value: unknown): Array<string> => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((entry): entry is string => {
    return typeof entry === 'string';
  });
};
