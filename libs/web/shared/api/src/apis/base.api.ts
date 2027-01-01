import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  selectAccessToken,
  type AuthRootState,
} from '@toxictoast/web-shared-auth';
import { API_DEFAULTS, API_ENV } from '../constants/index';

/** alle Bereiche hängen ihre Endpunkte per injectEndpoints an diese eine API */
export const baseApi = createApi({
  reducerPath: API_DEFAULTS.REDUCER_PATH,
  baseQuery: fetchBaseQuery({
    baseUrl: API_ENV.URL,
    prepareHeaders: (headers, { getState }) => {
      const token = selectAccessToken(getState() as AuthRootState);
      if (token !== null) {
        headers.set(
          API_DEFAULTS.AUTHORIZATION_HEADER,
          `${API_DEFAULTS.BEARER_PREFIX}${token}`,
        );
      }
      return headers;
    },
  }),
  endpoints: () => ({}),
});
