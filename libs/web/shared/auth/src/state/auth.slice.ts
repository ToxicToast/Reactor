import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  AUTH_DEFAULTS,
  AUTH_INITIAL_STATE,
  AUTH_STATUS,
} from '../constants/index';
import type { AuthState, AuthUser } from '../data/index';

export const authSlice = createSlice({
  name: AUTH_DEFAULTS.SLICE_NAME,
  initialState: AUTH_INITIAL_STATE,
  reducers: {
    signedIn: (_state, action: PayloadAction<AuthUser>): AuthState => {
      return {
        status: AUTH_STATUS.AUTHENTICATED,
        accessToken: action.payload.accessToken,
        name: action.payload.name,
      };
    },
    signedOut: (): AuthState => {
      return { ...AUTH_INITIAL_STATE, status: AUTH_STATUS.ANONYMOUS };
    },
  },
});

export const { signedIn, signedOut } = authSlice.actions;
