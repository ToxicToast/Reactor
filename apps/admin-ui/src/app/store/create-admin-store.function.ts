import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '@toxictoast/web-shared-api';
import { adminReducer } from './admin.reducer';
import type { AdminState } from './admin-state.type';

export const createAdminStore = (preloadedState?: Partial<AdminState>) => {
  return configureStore({
    reducer: adminReducer,
    middleware: (getDefaultMiddleware) => {
      return getDefaultMiddleware().concat(baseApi.middleware);
    },
    preloadedState,
  });
};
