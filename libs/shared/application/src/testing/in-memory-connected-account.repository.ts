import type {
  ConnectedAccountAnemic,
  Repository,
} from '@toxictoast/shared-kernel';
import type { Nullable, Optional } from '@toxictoast/shared-types';

/** gemeinsame Basis für YouTube, Instagram und TikTok; die Plattform ergänzt ihr findBy…Id über findOne */
export abstract class InMemoryConnectedAccountRepository<
  TAnemic extends ConnectedAccountAnemic,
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
    const accounts = [...this.items.values()].filter((account) => {
      return withDeleted || account.deleted_at === null;
    });
    return accounts.slice(
      offset,
      limit === undefined ? undefined : offset + limit,
    );
  }

  async findById(id: TAnemic['id']): Promise<Nullable<TAnemic>> {
    return this.items.get(id) ?? null;
  }

  async findConnected(): Promise<Array<TAnemic>> {
    return [...this.items.values()].filter((account) => {
      return account.connected && account.deleted_at === null;
    });
  }

  protected findOne(matches: (account: TAnemic) => boolean): Nullable<TAnemic> {
    return [...this.items.values()].find(matches) ?? null;
  }
}
