import type { AuthState } from '../data/index';
import { AUTH_STATUS } from './auth-status.constant';

export const AUTH_INITIAL_STATE: AuthState = {
  status: AUTH_STATUS.UNKNOWN,
  accessToken: null,
  name: null,
};
