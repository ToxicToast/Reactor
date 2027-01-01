import { useContext } from 'react';
import type { AuthClient } from '../services/index';
import { AuthClientContext } from './auth-client.context';

export const useAuthClient = (): AuthClient => {
  const client = useContext(AuthClientContext);
  if (!client) {
    throw new Error('AuthClientContext is missing');
  }
  return client;
};
