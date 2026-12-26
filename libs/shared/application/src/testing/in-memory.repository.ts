import type { Anemic, Repository } from '@toxictoast/shared-kernel';
import type { Nullable, Optional } from '@toxictoast/shared-types';

/** gemeinsame Basis für Repositories im Speicher; Entitäten ergänzen nur ihre eigenen Abfragen */
export abstract class InMemoryRepository<
  TAnemic extends Anemic,
> implements Repository<TAnemic> {
  readonly items = new Map<TAnemic['id'], TAnemic>();

  async save(anemic: TAnemic): Promise<TAnemic> {
    this.items.set(anemic.id, anemic);
    return anemic;
  }

  async findList(
    limit?: Optional<number>,
    offset = 0,
    withDeleted = false,
  ): Promise<Array<TAnemic>> {
    const items = [...this.items.values()].filter((item) => {
      return withDeleted || item.deleted_at === null;
    });
    return items.slice(
      offset,
      limit === undefined ? undefined : offset + limit,
    );
  }

  async findById(
    id: TAnemic['id'],
    withDeleted = false,
  ): Promise<Nullable<TAnemic>> {
    const item = this.items.get(id) ?? null;
    if (item && !withDeleted && item.deleted_at !== null) {
      return null;
    }
    return item;
  }
}
