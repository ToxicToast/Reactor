import type { Nullable } from '@toxictoast/shared-types';
import type { InstagramContainerStates } from '../constants/index.js';

export interface InstagramContainerStatus {
  readonly state: (typeof InstagramContainerStates)[keyof typeof InstagramContainerStates];
  /** Metas Begründung bei failed */
  readonly detail: Nullable<string>;
}
