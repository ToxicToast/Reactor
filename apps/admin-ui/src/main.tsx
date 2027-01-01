import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import {
  AuthClient,
  AuthClientContext,
  authConfigFromEnv,
  bootstrapAuth,
} from '@toxictoast/web-shared-auth';
import App from './app/app';
import { createAdminStore } from './app/store/index';
import './styles.css';

const store = createAdminStore();
const authClient = new AuthClient(authConfigFromEnv());
void bootstrapAuth(authClient, store.dispatch);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <StrictMode>
    <Provider store={store}>
      <AuthClientContext.Provider value={authClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthClientContext.Provider>
    </Provider>
  </StrictMode>,
);
