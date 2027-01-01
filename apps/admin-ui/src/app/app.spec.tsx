import { render } from '@testing-library/react';
import {
  AUTH_STATUS,
  AuthClientContext,
  type AuthClient,
} from '@toxictoast/web-shared-auth';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import App from './app';
import { createAdminStore } from './store/index';

const renderApp = (status: (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS]) => {
  const store = createAdminStore({
    auth: { status, accessToken: null, name: 'Thomas' },
  });
  return render(
    <Provider store={store}>
      <AuthClientContext.Provider value={{} as AuthClient}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </AuthClientContext.Provider>
    </Provider>,
  );
};

describe('App', () => {
  it('shows the dashboard inside the admin layout when signed in', () => {
    const { getAllByText } = renderApp(AUTH_STATUS.AUTHENTICATED);

    expect(getAllByText('Übersicht').length).toBeGreaterThan(0);
    expect(getAllByText('Thomas').length).toBeGreaterThan(0);
  });

  it('asks to sign in without a session', () => {
    const { getByText } = renderApp(AUTH_STATUS.ANONYMOUS);

    expect(getByText('Mit Keycloak anmelden')).toBeTruthy();
  });
});
