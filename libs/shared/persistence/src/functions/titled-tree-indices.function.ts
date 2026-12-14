import type { EntitySchemaIndexOptions } from 'typeorm';

/** Titel eindeutig unter demselben Elternteil; die Domain prüft, der Index fängt nur Wettläufe ab */
export const titledTreeIndices = (
  tableName: string,
): Array<EntitySchemaIndexOptions> => {
  return [
    { name: `idx_${tableName}_parent`, columns: ['parent_id'] },
    {
      name: `uq_${tableName}_parent_title`,
      columns: ['parent_id', 'title'],
      unique: true,
      where: 'deleted_at IS NULL',
    },
  ];
};
