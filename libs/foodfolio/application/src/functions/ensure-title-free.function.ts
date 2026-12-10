import { ConflictError, Result, type Id } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { TitledRepository } from '@toxictoast/foodfolio-domain';

/** Ein Titel darf unter den nicht gelöschten Einträgen nur einmal vorkommen; der Eintrag selbst zählt nicht. */
export const ensureTitleFree = async <TId extends Id<string>>(
  repository: TitledRepository<TId>,
  label: string,
  title: string,
  ownId: Nullable<TId> = null,
): Promise<Result<void>> => {
  const existing = await repository.findByTitle(title);
  if (existing && existing.id !== ownId) {
    return Result.fail(
      new ConflictError(`${label} "${existing.title}" already exists`),
    );
  }
  return Result.ok();
};
