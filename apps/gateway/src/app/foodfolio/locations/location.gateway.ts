import type { ClientGrpc } from '@nestjs/microservices';
import {
  LOCATION_SERVICE_NAME,
  type ChangeLocationParentRequest,
  type ChangeLocationParentResponse,
  type CreateLocationRequest,
  type CreateLocationResponse,
  type DeleteLocationResponse,
  type GetLocationRequest,
  type GetLocationResponse,
  type ListLocationsRequest,
  type ListLocationsResponse,
  type LocationServiceClient,
  type RestoreLocationResponse,
  type SetLocationFreezerRequest,
  type SetLocationFreezerResponse,
  type UpdateLocationRequest,
  type UpdateLocationResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class LocationGateway extends GrpcGateway<LocationServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, LOCATION_SERVICE_NAME, metadata);
  }

  create(request: CreateLocationRequest): Observable<CreateLocationResponse> {
    return this.service.createLocation(request, this.metadata());
  }

  update(request: UpdateLocationRequest): Observable<UpdateLocationResponse> {
    return this.service.updateLocation(request, this.metadata());
  }

  changeParent(
    request: ChangeLocationParentRequest,
  ): Observable<ChangeLocationParentResponse> {
    return this.service.changeLocationParent(request, this.metadata());
  }

  setFreezer(
    request: SetLocationFreezerRequest,
  ): Observable<SetLocationFreezerResponse> {
    return this.service.setLocationFreezer(request, this.metadata());
  }

  delete(id: string): Observable<DeleteLocationResponse> {
    return this.service.deleteLocation({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreLocationResponse> {
    return this.service.restoreLocation({ id }, this.metadata());
  }

  get(request: GetLocationRequest): Observable<GetLocationResponse> {
    return this.service.getLocation(request, this.metadata());
  }

  list(request: ListLocationsRequest): Observable<ListLocationsResponse> {
    return this.service.listLocations(request, this.metadata());
  }
}
