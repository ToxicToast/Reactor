/** fetch, austauschbar für Tests; die URL als Objekt oder, z. B. bei vorsignierten Adressen, als Text */
export type HttpFetch<TUrl extends URL | string = URL> = (
  url: TUrl,
  init: RequestInit,
) => Promise<Response>;
