import type { ListEventsResponse } from '@toxictoast/contracts-grpc';
import type { AuditEventView } from '../interfaces/index.js';
import { auditEventView } from './audit-event-view.function.js';

export const auditEventListView = (
  response: ListEventsResponse,
): { events: Array<AuditEventView> } => {
  return { events: response.events.map(auditEventView) };
};
