import {
  Separator,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@toxictoast/web-shared-ui';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './admin-sidebar';

export function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
        </header>
        <main className="flex-1 p-4">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default AdminLayout;
