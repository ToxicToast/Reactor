import { InMemoryTitledRepository } from '@toxictoast/shared-application/testing';
import type {
  CompanyAnemic,
  CompanyRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryCompanyRepository
  extends InMemoryTitledRepository<CompanyAnemic>
  implements CompanyRepository {}
