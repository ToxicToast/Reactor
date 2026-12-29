import type { ListEventsRequest } from '@toxictoast/contracts-grpc';
import type { ListAuditEventsQueryDto } from '../dtos/index.js';

export const auditEventsRequestOf = (
  query: ListAuditEventsQueryDto,
): ListEventsRequest => {
  return {
    correlation_id: query.correlation_id,
    actor_id: query.actor_id,
    actor_type: query.actor_type,
    aggregate_id: query.aggregate_id,
    event_namespace: query.namespace,
    from: query.from,
    to: query.to,
    limit: query.limit,
    offset: query.offset,
  };
};
