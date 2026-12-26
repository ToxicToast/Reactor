import type { TitledMessages } from './titled-messages.interface.js';

export interface TitledTreeMessages extends TitledMessages {
  readonly OWN_PARENT: string;
}
