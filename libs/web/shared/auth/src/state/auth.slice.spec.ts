import { AUTH_INITIAL_STATE, AUTH_STATUS } from '../constants/index';
import { authSlice, signedIn, signedOut } from './auth.slice';

describe('authSlice', () => {
  it('starts unknown and keeps the token after sign in', () => {
    const state = authSlice.reducer(
      AUTH_INITIAL_STATE,
      signedIn({ accessToken: 'token', name: 'Thomas' }),
    );

    expect(state).toEqual({
      status: AUTH_STATUS.AUTHENTICATED,
      accessToken: 'token',
      name: 'Thomas',
    });
  });

  it('forgets the token after sign out', () => {
    const state = authSlice.reducer(
      {
        status: AUTH_STATUS.AUTHENTICATED,
        accessToken: 'token',
        name: 'Thomas',
      },
      signedOut(),
    );

    expect(state).toEqual({
      status: AUTH_STATUS.ANONYMOUS,
      accessToken: null,
      name: null,
    });
  });
});
