import type { EntitySchemaIndexOptions } from 'typeorm';

/** Titel eindeutig unter den nicht gelöschten; die Domain prüft ohne Groß- und Kleinschreibung, der Index fängt nur Wettläufe ab */
export const titledIndices = (
  tableName: string,
): Array<EntitySchemaIndexOptions> => {
  return [
    {
      name: `uq_${tableName}_title`,
      columns: ['title'],
      unique: true,
      where: 'deleted_at IS NULL',
    },
  ];
};
