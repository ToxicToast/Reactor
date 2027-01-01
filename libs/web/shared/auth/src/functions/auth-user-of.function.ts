import type { User } from 'oidc-client-ts';
import type { AuthUser } from '../data/index';

export const authUserOf = (user: User): AuthUser => {
  return {
    accessToken: user.access_token,
    name:
      user.profile.name ?? user.profile.preferred_username ?? user.profile.sub,
  };
};
