import {
  ConflictError,
  Result,
  type TitledAnemic,
  type TitledRepository,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';

/** Ein Titel darf unter den nicht gelöschten Einträgen nur einmal vorkommen; der Eintrag selbst zählt nicht. */
export const ensureTitleFree = async <TAnemic extends TitledAnemic>(
  repository: TitledRepository<TAnemic>,
  name: string,
  title: string,
  ownId: Nullable<TAnemic['id']> = null,
): Promise<Result<void>> => {
  const existing = await repository.findByTitle(title);
  if (existing && existing.id !== ownId) {
    return Result.fail(
      new ConflictError(`${name} "${existing.title}" already exists`),
    );
  }
  return Result.ok();
};
