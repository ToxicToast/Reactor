import {
  type Anemic,
  type DomainEvent,
  Result,
} from '@toxictoast/shared-kernel';
import type {
  Outbox,
  PersistableDomain,
  SaveRepository,
  UnitOfWork,
} from '../interfaces/index.js';

export class DomainPersistence {
  constructor(
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
  ) {}

  /** Schreibt nur, wenn das Aggregat Events ausgelöst hat – ohne Events gab es keine fachliche Änderung. */
  async persist<TAnemic extends Anemic>(
    domain: PersistableDomain<TAnemic>,
    repository: SaveRepository<TAnemic>,
  ): Promise<Result<TAnemic>> {
    const events = domain.toEvents();
    const anemic = domain.toAnemic();

    if (events.length === 0) {
      return Result.ok(anemic);
    }

    return Result.ok(await this.write(anemic, events, repository));
  }

  /** Mehrere Aggregate in einer Transaktion, z. B. ein Kauf mehrerer Packungen; alle oder keins. */
  async persistAll<TAnemic extends Anemic>(
    domains: ReadonlyArray<PersistableDomain<TAnemic>>,
    repository: SaveRepository<TAnemic>,
  ): Promise<Result<Array<TAnemic>>> {
    const pending = domains.map((domain) => {
      return { events: domain.toEvents(), anemic: domain.toAnemic() };
    });

    const saved = await this.uow.run(async () => {
      const written: Array<TAnemic> = [];
      for (const entry of pending) {
        written.push(await repository.save(entry.anemic));
        if (entry.events.length > 0) {
          await this.outbox.add(entry.events);
        }
      }
      return written;
    });
    return Result.ok(saved);
  }

  /** Schreibt immer, z. B. für Zähler ohne Event; vorhandene Events landen trotzdem in der Outbox. */
  async save<TAnemic extends Anemic>(
    domain: PersistableDomain<TAnemic>,
    repository: SaveRepository<TAnemic>,
  ): Promise<TAnemic> {
    const events = domain.toEvents();
    const anemic = domain.toAnemic();

    if (events.length === 0) {
      return repository.save(anemic);
    }

    return this.write(anemic, events, repository);
  }

  private write<TAnemic extends Anemic>(
    anemic: TAnemic,
    events: ReadonlyArray<DomainEvent>,
    repository: SaveRepository<TAnemic>,
  ): Promise<TAnemic> {
    return this.uow.run(async () => {
      const saved = await repository.save(anemic);
      await this.outbox.add(events);
      return saved;
    });
  }
}
