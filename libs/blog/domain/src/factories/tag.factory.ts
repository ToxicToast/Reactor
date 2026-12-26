import {
  DomainContext,
  Factory,
  Result,
  titleOf,
} from '@toxictoast/shared-kernel';
import type { TagAnemic } from '../anemics/index.js';
import { TagDomain } from '../domains/index.js';
import type { TagData } from '../data/index.js';
import { Slug } from '../valueObjects/index.js';

export class TagFactory implements Factory<TagAnemic, TagDomain, TagData> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: TagAnemic): TagDomain {
    return new TagDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: TagDomain): TagAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TagData): Result<TagDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }
    const slug = Slug.fromTitle(title.value);
    if (slug.isFailure) {
      return Result.fail(slug.error);
    }

    const domain = new TagDomain(
      {
        id: this.ctx.id.generate<'Tag'>(),
        title: title.value,
        slug: slug.value.value,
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
