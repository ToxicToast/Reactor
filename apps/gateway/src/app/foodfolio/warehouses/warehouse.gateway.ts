import type { ClientGrpc } from '@nestjs/microservices';
import {
  WAREHOUSE_SERVICE_NAME,
  type CreateWarehouseRequest,
  type CreateWarehouseResponse,
  type DeleteWarehouseResponse,
  type GetWarehouseRequest,
  type GetWarehouseResponse,
  type ListWarehousesRequest,
  type ListWarehousesResponse,
  type RestoreWarehouseResponse,
  type UpdateWarehouseRequest,
  type UpdateWarehouseResponse,
  type WarehouseServiceClient,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class WarehouseGateway extends GrpcGateway<WarehouseServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, WAREHOUSE_SERVICE_NAME, metadata);
  }

  create(request: CreateWarehouseRequest): Observable<CreateWarehouseResponse> {
    return this.service.createWarehouse(request, this.metadata());
  }

  update(request: UpdateWarehouseRequest): Observable<UpdateWarehouseResponse> {
    return this.service.updateWarehouse(request, this.metadata());
  }

  delete(id: string): Observable<DeleteWarehouseResponse> {
    return this.service.deleteWarehouse({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreWarehouseResponse> {
    return this.service.restoreWarehouse({ id }, this.metadata());
  }

  get(request: GetWarehouseRequest): Observable<GetWarehouseResponse> {
    return this.service.getWarehouse(request, this.metadata());
  }

  list(request: ListWarehousesRequest): Observable<ListWarehousesResponse> {
    return this.service.listWarehouses(request, this.metadata());
  }
}
