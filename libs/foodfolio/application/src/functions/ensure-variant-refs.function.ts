import type {
  CompanyRepository,
  ItemRepository,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';
import { ensureExists } from '@toxictoast/shared-application';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../constants/index.js';
import type { AddItemVariantInput } from '../data/index.js';
import { ensureEansFree } from './ensure-eans-free.function.js';

/** Marke und Gebinde existieren, falls gesetzt, und keine EAN gehört schon einem anderen Item */
export const ensureVariantRefs = async (
  input: AddItemVariantInput,
  items: ItemRepository,
  companies: CompanyRepository,
  packagings: PackagingRepository,
): Promise<Result<void>> => {
  const company = await ensureExists(
    companies,
    FOODFOLIO_NAMES.COMPANY,
    input.company_id,
  );
  if (company.isFailure) {
    return company;
  }
  const packaging = await ensureExists(
    packagings,
    FOODFOLIO_NAMES.PACKAGING,
    input.packaging_id,
  );
  if (packaging.isFailure) {
    return packaging;
  }
  return ensureEansFree(items, input.eans, input.item_id);
};
