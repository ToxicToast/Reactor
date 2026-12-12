import { GetTitledUseCase } from '@toxictoast/shared-application';
import type {
  CompanyAnemic,
  CompanyRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetCompanyUseCase extends GetTitledUseCase<CompanyAnemic> {
  constructor(repository: CompanyRepository) {
    super(FOODFOLIO_NAMES.COMPANY, repository);
  }
}
