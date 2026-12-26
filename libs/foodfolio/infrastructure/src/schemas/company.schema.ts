import { titledSchema } from '@toxictoast/shared-persistence';

export const CompanySchema = titledSchema({
  name: 'Company',
  tableName: 'companies',
});
