import {
  AggregateEditor,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  CompanyRepository,
  ItemAnemic,
  ItemDomain,
  ItemFactory,
  ItemRepository,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { AddItemVariantInput } from '../../data/index.js';
import { ensureVariantRefs } from '../../functions/index.js';

export class AddItemVariantUseCase implements UseCase<
  AddItemVariantInput,
  ItemAnemic
> {
  private readonly editor: AggregateEditor<ItemAnemic, ItemDomain>;

  constructor(
    factory: ItemFactory,
    private readonly items: ItemRepository,
    private readonly companies: CompanyRepository,
    private readonly packagings: PackagingRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ItemAnemic, ItemDomain>(
      FOODFOLIO_NAMES.ITEM,
      factory,
      items,
      persistence,
    );
  }

  async execute(input: AddItemVariantInput): Promise<Result<ItemAnemic>> {
    const refs = await ensureVariantRefs(
      input,
      this.items,
      this.companies,
      this.packagings,
    );
    if (refs.isFailure) {
      return Result.fail(refs.error);
    }
    return this.editor.change(input.item_id, (domain) => {
      const added = domain.addVariant(input);
      if (added.isFailure) {
        return Result.fail(added.error);
      }
      return Result.ok();
    });
  }
}
