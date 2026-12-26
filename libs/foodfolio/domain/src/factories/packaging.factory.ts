import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
  type TitledData,
} from '@toxictoast/shared-kernel';
import type { PackagingAnemic } from '../anemics/index.js';
import { PackagingDomain } from '../domains/index.js';

export class PackagingFactory implements Factory<
  PackagingAnemic,
  PackagingDomain,
  TitledData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: PackagingAnemic): PackagingDomain {
    return new PackagingDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: PackagingDomain): PackagingAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledData): Result<PackagingDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new PackagingDomain(
      {
        id: this.ctx.id.generate<'Packaging'>(),
        title: title.value,
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.create();
    return Result.ok(domain);
  }
}
