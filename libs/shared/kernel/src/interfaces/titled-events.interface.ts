import type { DomainEventDefinition } from './domain-event-definition.interface.js';

export interface TitledEvents {
  readonly CREATED: DomainEventDefinition;
  readonly UPDATED: DomainEventDefinition;
  readonly DELETED: DomainEventDefinition;
  readonly RESTORED: DomainEventDefinition;
}
