import { combineReducers } from '@reduxjs/toolkit';
import { baseApi } from '@toxictoast/web-shared-api';
import { authSlice } from '@toxictoast/web-shared-auth';

export const adminReducer = combineReducers({
  [authSlice.name]: authSlice.reducer,
  [baseApi.reducerPath]: baseApi.reducer,
});
