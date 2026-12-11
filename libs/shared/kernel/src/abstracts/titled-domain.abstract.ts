import { Result } from '../classes/index.js';
import { ConflictError } from '../errors/index.js';
import { titleOf } from '../functions/index.js';
import type {
  TitledAnemic,
  TitledEvents,
  TitledMessages,
} from '../interfaces/index.js';
import type { Mutable } from '../types/index.js';
import { BaseDomain } from './base-domain.abstract.js';

/**
 * Anlegen, umbenennen, löschen und wiederherstellen von Stammdaten mit Titel.
 * Die Entität liefert nur ihre Events, Meldungen und ihr Event-Payload.
 */
export abstract class TitledDomain<
  TAnemic extends TitledAnemic,
  TPayload extends object,
> extends BaseDomain<TAnemic, TPayload> {
  protected abstract readonly events: TitledEvents;
  protected abstract readonly messages: TitledMessages;

  create(): void {
    this.raise(this.events.CREATED);
  }

  rename(title: string): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const next = titleOf(title);
    if (next.isFailure) {
      return Result.fail(next.error);
    }
    if (next.value === this.titled.title) {
      return Result.ok();
    }

    this.titled.title = next.value;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  delete(): void {
    this.markDeleted(this.events.DELETED);
  }

  restore(): void {
    this.markRestored(this.events.RESTORED);
  }

  /** wie account in ConnectedAccountDomain: ein generischer State lässt sich sonst nicht beschreiben */
  private get titled(): Mutable<TitledAnemic> {
    return this.state as unknown as Mutable<TitledAnemic>;
  }
}
