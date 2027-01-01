import type { AuthRootState } from '../data/index';

export const selectAuthStatus = (state: AuthRootState) => {
  return state.auth.status;
};

export const selectAccessToken = (state: AuthRootState) => {
  return state.auth.accessToken;
};

export const selectAuthName = (state: AuthRootState) => {
  return state.auth.name;
};
