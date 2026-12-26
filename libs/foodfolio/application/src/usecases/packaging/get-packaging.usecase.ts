import { GetTitledUseCase } from '@toxictoast/shared-application';
import type {
  PackagingAnemic,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetPackagingUseCase extends GetTitledUseCase<PackagingAnemic> {
  constructor(repository: PackagingRepository) {
    super(FOODFOLIO_NAMES.PACKAGING, repository);
  }
}
