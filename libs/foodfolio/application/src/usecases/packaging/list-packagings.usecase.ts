import { ListTitledUseCase } from '@toxictoast/shared-application';
import type {
  PackagingAnemic,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';

export class ListPackagingsUseCase extends ListTitledUseCase<PackagingAnemic> {
  constructor(repository: PackagingRepository) {
    super(repository);
  }
}
