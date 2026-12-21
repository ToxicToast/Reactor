import type {
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type {
  ShoppingEntryAnemic,
  ShoppingEntryDomain,
  ShoppingEntryFactory,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { CompleteShoppingEntriesInput } from '../../data/index.js';

/** ein Kauf hakt alle offenen Einträge zu diesem Item ab, egal welche Menge gekauft wurde */
export class CompleteShoppingEntriesUseCase implements UseCase<
  CompleteShoppingEntriesInput,
  Array<ShoppingEntryAnemic>
> {
  constructor(
    private readonly factory: ShoppingEntryFactory,
    private readonly entries: ShoppingEntryRepository,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(
    input: CompleteShoppingEntriesInput,
  ): Promise<Result<Array<ShoppingEntryAnemic>>> {
    const open = await this.entries.findOpenByItem(input.item_id);
    const domains: Array<ShoppingEntryDomain> = [];
    for (const anemic of open) {
      const domain = this.factory.reconstitute(anemic);
      const checked = domain.check();
      if (checked.isFailure) {
        return Result.fail(checked.error);
      }
      domains.push(domain);
    }
    return this.persistence.persistAll(domains, this.entries);
  }
}
