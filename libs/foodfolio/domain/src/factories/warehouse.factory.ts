import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
  type TitledData,
} from '@toxictoast/shared-kernel';
import type { WarehouseAnemic } from '../anemics/index.js';
import { WarehouseDomain } from '../domains/index.js';

export class WarehouseFactory implements Factory<
  WarehouseAnemic,
  WarehouseDomain,
  TitledData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: WarehouseAnemic): WarehouseDomain {
    return new WarehouseDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: WarehouseDomain): WarehouseAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledData): Result<WarehouseDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new WarehouseDomain(
      {
        id: this.ctx.id.generate<'Warehouse'>(),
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
