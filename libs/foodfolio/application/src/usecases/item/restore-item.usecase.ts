import {
  RestoreTitledUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  ItemAnemic,
  ItemDomain,
  ItemFactory,
  ItemRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class RestoreItemUseCase extends RestoreTitledUseCase<
  ItemAnemic,
  ItemDomain
> {
  constructor(
    factory: ItemFactory,
    repository: ItemRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.ITEM, factory, repository, persistence);
  }
}
