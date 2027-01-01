import { Toaster, TooltipProvider } from '@toxictoast/web-shared-ui';
import { Route, Routes } from 'react-router-dom';
import { ADMIN_ROUTES } from './constants/index';
import { AdminLayout } from './layout/index';
import { DashboardPage } from './pages/index';

export function App() {
  return (
    <TooltipProvider>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path={ADMIN_ROUTES.DASHBOARD} element={<DashboardPage />} />
        </Route>
      </Routes>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
