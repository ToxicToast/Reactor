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
import type { UpdateItemVariantInput } from '../../data/index.js';
import { ensureVariantRefs } from '../../functions/index.js';

export class UpdateItemVariantUseCase implements UseCase<
  UpdateItemVariantInput,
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

  async execute(input: UpdateItemVariantInput): Promise<Result<ItemAnemic>> {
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
      return domain.updateVariant(input.variant_id, input);
    });
  }
}
