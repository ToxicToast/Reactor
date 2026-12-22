/** fetch, austauschbar für Tests */
export type HttpFetch = (url: URL, init: RequestInit) => Promise<Response>;
