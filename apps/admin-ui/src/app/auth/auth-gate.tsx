import { AUTH_STATUS, selectAuthStatus } from '@toxictoast/web-shared-auth';
import { Skeleton } from '@toxictoast/web-shared-ui';
import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { LoginScreen } from './login-screen';

/** zeigt den Inhalt erst, wenn feststeht, dass jemand angemeldet ist */
export function AuthGate({ children }: { children: ReactNode }) {
  const status = useSelector(selectAuthStatus);

  if (status === AUTH_STATUS.UNKNOWN) {
    return <Skeleton className="m-4 h-8 w-48" />;
  }
  if (status === AUTH_STATUS.ANONYMOUS) {
    return <LoginScreen />;
  }
  return children;
}

export default AuthGate;
