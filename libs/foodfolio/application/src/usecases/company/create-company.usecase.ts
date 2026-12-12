import {
  CreateTitledUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  CompanyAnemic,
  CompanyDomain,
  CompanyFactory,
  CompanyRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class CreateCompanyUseCase extends CreateTitledUseCase<
  CompanyAnemic,
  CompanyDomain
> {
  constructor(
    factory: CompanyFactory,
    repository: CompanyRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.COMPANY, factory, repository, persistence);
  }
}
