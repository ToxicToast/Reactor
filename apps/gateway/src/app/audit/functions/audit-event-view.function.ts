import { AuditActorType, type AuditEvent } from '@toxictoast/contracts-grpc';
import { parseJson } from '../../common/functions/index.js';
import { AUDIT_ACTOR_TYPE_NAMES } from '../constants/index.js';
import type { AuditEventView } from '../interfaces/index.js';

export const auditEventView = (event: AuditEvent): AuditEventView => {
  const type = event.actor?.type ?? AuditActorType.AUDIT_ACTOR_TYPE_UNKNOWN;
  return {
    event_id: event.event_id,
    event_namespace: event.event_namespace,
    event_name: event.event_name,
    event_version: event.event_version,
    aggregate_id: event.aggregate_id,
    occurred_at: event.occurred_at,
    actor: {
      type: AUDIT_ACTOR_TYPE_NAMES[type] ?? type,
      id: event.actor?.id,
      ip: event.actor?.ip,
    },
    correlation_id: event.correlation_id,
    payload: parseJson(event.payload_json),
    recorded_at: event.recorded_at,
  };
};
