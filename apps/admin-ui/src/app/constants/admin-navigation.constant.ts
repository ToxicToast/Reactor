import { LayoutDashboardIcon } from 'lucide-react';
import type { AdminNavigationItem } from '../interfaces/index';
import { ADMIN_ROUTES } from './admin-routes.constant';

/** die Einträge der Sidebar; neue Bereiche kommen hier dazu */
export const ADMIN_NAVIGATION: ReadonlyArray<AdminNavigationItem> = [
  {
    label: 'Übersicht',
    path: ADMIN_ROUTES.DASHBOARD,
    icon: LayoutDashboardIcon,
  },
];
