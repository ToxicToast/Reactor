import type { TitledAnemic, TitledRepository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import { InMemoryRepository } from './in-memory.repository.js';

/** gemeinsame Basis für Stammdaten mit Titel; die Entität erbt nur */
export abstract class InMemoryTitledRepository<TAnemic extends TitledAnemic>
  extends InMemoryRepository<TAnemic>
  implements TitledRepository<TAnemic>
{
  async findByTitle(title: string): Promise<Nullable<TAnemic>> {
    const wanted = title.toLowerCase();
    return (
      [...this.items.values()].find((item) => {
        return item.deleted_at === null && item.title.toLowerCase() === wanted;
      }) ?? null
    );
  }
}
