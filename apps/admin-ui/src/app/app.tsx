import { Toaster, TooltipProvider } from '@toxictoast/web-shared-ui';
import { Route, Routes } from 'react-router-dom';
import { AuthGate } from './auth/index';
import { ADMIN_ROUTES } from './constants/index';
import { AdminLayout } from './layout/index';
import { DashboardPage } from './pages/index';

export function App() {
  return (
    <TooltipProvider>
      <AuthGate>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path={ADMIN_ROUTES.DASHBOARD} element={<DashboardPage />} />
          </Route>
        </Routes>
      </AuthGate>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
