/** austauschbar für Tests */
export type MediaFetch = (url: string, init: RequestInit) => Promise<Response>;
