import type { ClientGrpc } from '@nestjs/microservices';
import {
  OPEN_FOOD_FACTS_SERVICE_NAME,
  type GetOpenFoodFactsProductResponse,
  type OpenFoodFactsServiceClient,
  type RefreshOpenFoodFactsProductResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../grpc/abstracts/index.js';
import type { RequestMetadata } from '../grpc/services/index.js';

export class OpenFoodFactsGateway extends GrpcGateway<OpenFoodFactsServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, OPEN_FOOD_FACTS_SERVICE_NAME, metadata);
  }

  get(ean: string): Observable<GetOpenFoodFactsProductResponse> {
    return this.service.getOpenFoodFactsProduct({ ean }, this.metadata());
  }

  refresh(ean: string): Observable<RefreshOpenFoodFactsProductResponse> {
    return this.service.refreshOpenFoodFactsProduct({ ean }, this.metadata());
  }
}
