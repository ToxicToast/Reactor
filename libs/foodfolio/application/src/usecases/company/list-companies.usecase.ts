import { ListTitledUseCase } from '@toxictoast/shared-application';
import type {
  CompanyAnemic,
  CompanyRepository,
} from '@toxictoast/foodfolio-domain';

export class ListCompaniesUseCase extends ListTitledUseCase<CompanyAnemic> {
  constructor(repository: CompanyRepository) {
    super(repository);
  }
}
