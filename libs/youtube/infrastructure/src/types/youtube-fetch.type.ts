/** austauschbar für Tests */
export type YouTubeFetch = (
  url: string,
  init: RequestInit,
) => Promise<Response>;
