import type { ClientGrpc } from '@nestjs/microservices';
import {
  COMPANY_SERVICE_NAME,
  type CompanyServiceClient,
  type CreateCompanyRequest,
  type CreateCompanyResponse,
  type DeleteCompanyResponse,
  type GetCompanyRequest,
  type GetCompanyResponse,
  type ListCompaniesRequest,
  type ListCompaniesResponse,
  type RestoreCompanyResponse,
  type UpdateCompanyRequest,
  type UpdateCompanyResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import { GrpcGateway } from '../../grpc/abstracts/index.js';
import type { RequestMetadata } from '../../grpc/services/index.js';

export class CompanyGateway extends GrpcGateway<CompanyServiceClient> {
  constructor(grpc: ClientGrpc, metadata: RequestMetadata) {
    super(grpc, COMPANY_SERVICE_NAME, metadata);
  }

  create(request: CreateCompanyRequest): Observable<CreateCompanyResponse> {
    return this.service.createCompany(request, this.metadata());
  }

  update(request: UpdateCompanyRequest): Observable<UpdateCompanyResponse> {
    return this.service.updateCompany(request, this.metadata());
  }

  delete(id: string): Observable<DeleteCompanyResponse> {
    return this.service.deleteCompany({ id }, this.metadata());
  }

  restore(id: string): Observable<RestoreCompanyResponse> {
    return this.service.restoreCompany({ id }, this.metadata());
  }

  get(request: GetCompanyRequest): Observable<GetCompanyResponse> {
    return this.service.getCompany(request, this.metadata());
  }

  list(request: ListCompaniesRequest): Observable<ListCompaniesResponse> {
    return this.service.listCompanies(request, this.metadata());
  }
}
