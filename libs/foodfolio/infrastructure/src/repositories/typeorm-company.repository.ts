import type {
  CompanyAnemic,
  CompanyRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmTitledRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import { CompanySchema } from '../schemas/index.js';

export class TypeOrmCompanyRepository
  extends TypeOrmTitledRepository<CompanyAnemic>
  implements CompanyRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, CompanySchema);
  }
}
