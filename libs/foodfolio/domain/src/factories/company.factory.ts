import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
  type TitledData,
} from '@toxictoast/shared-kernel';
import type { CompanyAnemic } from '../anemics/index.js';
import { CompanyDomain } from '../domains/index.js';

export class CompanyFactory implements Factory<
  CompanyAnemic,
  CompanyDomain,
  TitledData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: CompanyAnemic): CompanyDomain {
    return new CompanyDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: CompanyDomain): CompanyAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledData): Result<CompanyDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new CompanyDomain(
      {
        id: this.ctx.id.generate<'Company'>(),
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
