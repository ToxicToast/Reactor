import {
  NotFoundError,
  Result,
  type Anemic,
  type Repository,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';

/** ein Verweis auf einen anderen Eintrag: ohne ID nichts zu prüfen, mit ID muss er da sein */
export const ensureExists = async <TAnemic extends Anemic>(
  repository: Repository<TAnemic>,
  name: string,
  id: Nullable<TAnemic['id']>,
): Promise<Result<void>> => {
  if (id === null) {
    return Result.ok();
  }
  const found = await repository.findById(id);
  if (!found) {
    return Result.fail(new NotFoundError(name, id));
  }
  return Result.ok();
};
