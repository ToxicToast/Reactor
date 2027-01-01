import { selectAuthName, useAuthClient } from '@toxictoast/web-shared-auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@toxictoast/web-shared-ui';
import { LogOutIcon, UserIcon } from 'lucide-react';
import { useSelector } from 'react-redux';
import { ADMIN_TEXTS } from '../constants/index';

export function AdminUserMenu() {
  const client = useAuthClient();
  const name = useSelector(selectAuthName);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton tooltip={name ?? undefined}>
              <UserIcon />
              <span>{name}</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start">
            <DropdownMenuItem
              onClick={() => {
                void client.signOut();
              }}
            >
              <LogOutIcon />
              {ADMIN_TEXTS.SIGN_OUT}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export default AdminUserMenu;
