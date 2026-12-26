/** JSON aus einem gRPC-Textfeld; kaputtes JSON bleibt als Text sichtbar */
export const parseJson = (json: string): unknown => {
  try {
    return JSON.parse(json);
  } catch {
    return { unparsable: json };
  }
};
