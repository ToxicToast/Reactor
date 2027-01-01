import { API_PATHS } from '../constants/index';
import type { SessionView } from '../data/index';
import { baseApi } from './base.api';

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSession: build.query<SessionView, void>({
      query: () => API_PATHS.SESSION,
    }),
  }),
});

export const { useGetSessionQuery } = sessionApi;
