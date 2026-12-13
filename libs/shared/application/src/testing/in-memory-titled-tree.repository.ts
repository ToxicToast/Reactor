import type {
  TitledTreeAnemic,
  TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import { InMemoryTitledRepository } from './in-memory-titled.repository.js';

/** gemeinsame Basis für Bäume mit Titel; die Entität erbt nur */
export abstract class InMemoryTitledTreeRepository<
  TAnemic extends TitledTreeAnemic,
>
  extends InMemoryTitledRepository<TAnemic>
  implements TitledTreeRepository<TAnemic>
{
  async findChildren(parentId: TAnemic['id']): Promise<Array<TAnemic>> {
    return [...this.items.values()].filter((item) => {
      return item.deleted_at === null && item.parent_id === parentId;
    });
  }

  async findByTitleUnder(
    parentId: Nullable<TAnemic['id']>,
    title: string,
  ): Promise<Nullable<TAnemic>> {
    const wanted = title.toLowerCase();
    return (
      [...this.items.values()].find((item) => {
        return (
          item.deleted_at === null &&
          item.parent_id === parentId &&
          item.title.toLowerCase() === wanted
        );
      }) ?? null
    );
  }
}
