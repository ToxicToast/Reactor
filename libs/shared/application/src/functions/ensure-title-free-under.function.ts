import {
  ConflictError,
  Result,
  type TitledTreeAnemic,
  type TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';

/** Ein Titel darf unter demselben Elternteil nur einmal vorkommen; der Eintrag selbst zählt nicht. */
export const ensureTitleFreeUnder = async <TAnemic extends TitledTreeAnemic>(
  repository: TitledTreeRepository<TAnemic>,
  name: string,
  parentId: Nullable<TAnemic['id']>,
  title: string,
  ownId: Nullable<TAnemic['id']> = null,
): Promise<Result<void>> => {
  const existing = await repository.findByTitleUnder(parentId, title);
  if (existing && existing.id !== ownId) {
    return Result.fail(
      new ConflictError(`${name} "${existing.title}" already exists here`),
    );
  }
  return Result.ok();
};
