import type { AUTH_STATUS } from '../constants/auth-status.constant';

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];
