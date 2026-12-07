import type { ClientGrpc } from '@nestjs/microservices';
import {
  AssignClipStreamRequest,
  PUBLISHING_SERVICE_NAME,
  type ClipTargetRequest,
  type ListScheduledClipsRequest,
  type ListScheduledClipsResponse,
  type PublishingServiceClient,
  type RequestClipUploadRequest,
  type RequestClipUploadResponse,
  type RescheduleClipRequest,
  type ScheduledClipResponse,
  type UpdateClipTargetsRequest,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

/** nur die Verwaltung; Abholen und Ergebnisse meldet der Cronjob direkt per gRPC */
export class PublishingGateway extends GrpcGateway<PublishingServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, PUBLISHING_SERVICE_NAME, metadata);
  }

  list(
    request: ListScheduledClipsRequest,
  ): Observable<ListScheduledClipsResponse> {
    return this.service.listScheduledClips(request, this.metadata());
  }

  get(id: string): Observable<ScheduledClipResponse> {
    return this.service.getScheduledClip({ id }, this.metadata());
  }

  requestUpload(
    request: RequestClipUploadRequest,
  ): Observable<RequestClipUploadResponse> {
    return this.service.requestClipUpload(request, this.metadata());
  }

  confirmUpload(id: string): Observable<ScheduledClipResponse> {
    return this.service.confirmClipUpload({ id }, this.metadata());
  }

  release(id: string): Observable<ScheduledClipResponse> {
    return this.service.releaseClip({ id }, this.metadata());
  }

  reschedule(
    request: RescheduleClipRequest,
  ): Observable<ScheduledClipResponse> {
    return this.service.rescheduleClip(request, this.metadata());
  }

  updateTargets(
    request: UpdateClipTargetsRequest,
  ): Observable<ScheduledClipResponse> {
    return this.service.updateClipTargets(request, this.metadata());
  }

  cancel(id: string): Observable<ScheduledClipResponse> {
    return this.service.cancelClip({ id }, this.metadata());
  }

  retryTarget(request: ClipTargetRequest): Observable<ScheduledClipResponse> {
    return this.service.retryClipTarget(request, this.metadata());
  }

  assignStream(
    request: AssignClipStreamRequest,
  ): Observable<ScheduledClipResponse> {
    return this.service.assignClipStream(request, this.metadata());
  }
}
