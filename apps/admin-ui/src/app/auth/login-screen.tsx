import { Button } from '@toxictoast/web-shared-ui';
import { useAuthClient } from '@toxictoast/web-shared-auth';
import { useLocation } from 'react-router-dom';
import { ADMIN_TEXTS } from '../constants/index';

export function LoginScreen() {
  const client = useAuthClient();
  const location = useLocation();

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <section className="flex w-full max-w-sm flex-col gap-4 rounded-lg border p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold">{ADMIN_TEXTS.SIGN_IN_TITLE}</h1>
          <p className="text-sm text-muted-foreground">
            {ADMIN_TEXTS.SIGN_IN_TEXT}
          </p>
        </div>
        <Button
          onClick={() => {
            void client.signIn(`${location.pathname}${location.search}`);
          }}
        >
          {ADMIN_TEXTS.SIGN_IN}
        </Button>
      </section>
    </main>
  );
}

export default LoginScreen;
