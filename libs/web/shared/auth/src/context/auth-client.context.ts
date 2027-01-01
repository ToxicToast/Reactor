import { createContext } from 'react';
import type { Nullable } from '@toxictoast/shared-types';
import type { AuthClient } from '../services/index';

export const AuthClientContext = createContext<Nullable<AuthClient>>(null);
