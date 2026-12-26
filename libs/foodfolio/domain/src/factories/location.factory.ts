import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { LocationAnemic } from '../anemics/index.js';
import type { LocationData } from '../data/index.js';
import { LocationDomain } from '../domains/index.js';

export class LocationFactory implements Factory<
  LocationAnemic,
  LocationDomain,
  LocationData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: LocationAnemic): LocationDomain {
    return new LocationDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: LocationDomain): LocationAnemic {
    return domain.toAnemic();
  }

  createDomain(data: LocationData): Result<LocationDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new LocationDomain(
      {
        id: this.ctx.id.generate<'Location'>(),
        title: title.value,
        parent_id: data.parent_id,
        freezer: data.freezer,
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
