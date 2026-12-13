import type { Nullable } from '@toxictoast/shared-types';
import { Result } from '../classes/index.js';
import { ConflictError, ValidationError } from '../errors/index.js';
import type {
  TitledTreeAnemic,
  TitledTreeEventPayload,
  TitledTreeMessages,
} from '../interfaces/index.js';
import type { Mutable } from '../types/index.js';
import { TitledDomain } from './titled-domain.abstract.js';

/** Stammdaten mit Titel in einem Baum: zusätzlich umhängen; ob der neue Elternteil passt, prüft der HierarchyService */
export abstract class TitledTreeDomain<
  TAnemic extends TitledTreeAnemic,
  TPayload extends TitledTreeEventPayload<TAnemic['id']> =
    TitledTreeEventPayload<TAnemic['id']>,
> extends TitledDomain<TAnemic, TPayload> {
  protected abstract override readonly messages: TitledTreeMessages;

  changeParent(parentId: Nullable<TAnemic['id']>): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    if (parentId === this.state.id) {
      return Result.fail(new ValidationError(this.messages.OWN_PARENT));
    }
    if (parentId === this.tree.parent_id) {
      return Result.ok();
    }

    this.tree.parent_id = parentId;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  /** die Felder, die jedes Event eines Baums mit Titel trägt */
  protected titledTreePayload(): TitledTreeEventPayload<TAnemic['id']> {
    return {
      ...this.titledPayload(),
      parent_id: this.state.parent_id,
    };
  }

  /** wie titled in TitledDomain: ein generischer State lässt sich sonst nicht beschreiben */
  private get tree(): Mutable<TitledTreeAnemic> {
    return this.state as unknown as Mutable<TitledTreeAnemic>;
  }
}
