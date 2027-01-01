import type { Nullable } from '@toxictoast/shared-types';
import type { AuthStatus } from '../types/index';

export interface AuthConfig {
  readonly authority: string;
  readonly clientId: string;
  /** Rücksprung nach Login und Logout */
  readonly redirectUri: string;
}

export interface AuthUser {
  readonly accessToken: string;
  readonly name: string;
}

export interface AuthState {
  readonly status: AuthStatus;
  readonly accessToken: Nullable<string>;
  readonly name: Nullable<string>;
}

/** jeder Store, der den auth-Slice unter seinem Namen einhängt */
export interface AuthRootState {
  readonly auth: AuthState;
}
