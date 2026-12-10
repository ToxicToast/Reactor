import type { DomainEventDefinition } from '@toxictoast/shared-kernel';

/** jede Stammdaten-Art hat diese vier Events unter ihrem eigenen Namespace */
export interface TitledEvents {
  readonly CREATED: DomainEventDefinition;
  readonly UPDATED: DomainEventDefinition;
  readonly DELETED: DomainEventDefinition;
  readonly RESTORED: DomainEventDefinition;
}
