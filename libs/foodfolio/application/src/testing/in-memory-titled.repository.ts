import type { Id } from '@toxictoast/shared-kernel';
import type { Nullable, Optional } from '@toxictoast/shared-types';
import type {
  TitledAnemic,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryTitledRepository<
  TId extends Id<string>,
> implements TitledRepository<TId> {
  readonly items = new Map<TId, TitledAnemic<TId>>();

  async save(anemic: TitledAnemic<TId>): Promise<TitledAnemic<TId>> {
    this.items.set(anemic.id, anemic);
    return anemic;
  }

  async findList(
    limit?: Optional<number>,
    offset = 0,
    withDeleted = false,
  ): Promise<Array<TitledAnemic<TId>>> {
    const all = [...this.items.values()].filter((item) => {
      return withDeleted || item.deleted_at === null;
    });
    return all.slice(offset, limit === undefined ? undefined : offset + limit);
  }

  async findById(
    id: TId,
    withDeleted = false,
  ): Promise<Nullable<TitledAnemic<TId>>> {
    const item = this.items.get(id) ?? null;
    if (item && !withDeleted && item.deleted_at !== null) {
      return null;
    }
    return item;
  }

  async findByTitle(title: string): Promise<Nullable<TitledAnemic<TId>>> {
    const wanted = title.toLowerCase();
    return (
      [...this.items.values()].find((item) => {
        return item.deleted_at === null && item.title.toLowerCase() === wanted;
      }) ?? null
    );
  }
}
