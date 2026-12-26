import { Controller } from '@nestjs/common';
import {
  CompanyServiceControllerMethods,
  FoodfolioPermission,
  type CompanyServiceController,
  type CreateCompanyRequest,
  type CreateCompanyResponse,
  type DeleteCompanyRequest,
  type DeleteCompanyResponse,
  type GetCompanyRequest,
  type GetCompanyResponse,
  type ListCompaniesRequest,
  type ListCompaniesResponse,
  type RestoreCompanyRequest,
  type RestoreCompanyResponse,
  type UpdateCompanyRequest,
  type UpdateCompanyResponse,
} from '@toxictoast/contracts-grpc';
import {
  CreateCompanyUseCase,
  DeleteCompanyUseCase,
  GetCompanyUseCase,
  ListCompaniesUseCase,
  RestoreCompanyUseCase,
  UpdateCompanyUseCase,
} from '@toxictoast/foodfolio-application';
import {
  hasPermission,
  parseId,
  requirePermission,
  titledToProto,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';

@Controller()
@CompanyServiceControllerMethods()
export class CompanyGrpcController implements CompanyServiceController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly restoreCompanyUseCase: RestoreCompanyUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async createCompany(
    request: CreateCompanyRequest,
  ): Promise<CreateCompanyResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.COMPANY_WRITE);
    const company = unwrap(
      await this.createCompanyUseCase.execute({ title: request.title }),
    );
    return { company: titledToProto(company) };
  }

  async updateCompany(
    request: UpdateCompanyRequest,
  ): Promise<UpdateCompanyResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.COMPANY_WRITE);
    const company = unwrap(
      await this.updateCompanyUseCase.execute({
        id: parseId(request.id),
        title: request.title,
      }),
    );
    return { company: titledToProto(company) };
  }

  async deleteCompany(
    request: DeleteCompanyRequest,
  ): Promise<DeleteCompanyResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.COMPANY_DELETE,
    );
    const company = unwrap(
      await this.deleteCompanyUseCase.execute({ id: parseId(request.id) }),
    );
    return { company: titledToProto(company) };
  }

  async restoreCompany(
    request: RestoreCompanyRequest,
  ): Promise<RestoreCompanyResponse> {
    requirePermission(
      this.actors.current(),
      FoodfolioPermission.COMPANY_DELETE,
    );
    const company = unwrap(
      await this.restoreCompanyUseCase.execute({ id: parseId(request.id) }),
    );
    return { company: titledToProto(company) };
  }

  async getCompany(request: GetCompanyRequest): Promise<GetCompanyResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.COMPANY_READ);
    const company = unwrap(
      await this.getCompanyUseCase.execute({
        id: parseId(request.id),
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { company: titledToProto(company) };
  }

  async listCompanies(
    request: ListCompaniesRequest,
  ): Promise<ListCompaniesResponse> {
    requirePermission(this.actors.current(), FoodfolioPermission.COMPANY_READ);
    const companies = unwrap(
      await this.listCompaniesUseCase.execute({
        limit: request.limit,
        offset: request.offset,
        withDeleted: this.withDeleted(request.with_deleted),
      }),
    );
    return { companies: companies.map((company) => titledToProto(company)) };
  }

  private withDeleted(requested: boolean): boolean {
    return (
      requested &&
      hasPermission(this.actors.current(), FoodfolioPermission.COMPANY_DELETE)
    );
  }
}
