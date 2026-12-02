import type { PostRef } from '@toxictoast/publisher-domain';
import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

/**
 * Viele (platform, remote_id)-Paare in einer Abfrage, ohne je Paar einen
 * Parameter zu erzeugen: zwei Arrays, von unnest zu Zeilen zusammengelegt.
 * CAST statt ::, weil TypeORM :: als Parameter lesen würde.
 */
export const whereRefsIn = <TRow extends ObjectLiteral>(
  query: SelectQueryBuilder<TRow>,
  alias: string,
  refs: ReadonlyArray<PostRef>,
): SelectQueryBuilder<TRow> => {
  return query.andWhere(
    `(${alias}.platform, ${alias}.remote_id) IN (SELECT * FROM unnest(CAST(:refPlatforms AS varchar[]), CAST(:refRemoteIds AS varchar[])))`,
    {
      refPlatforms: refs.map((ref) => ref.platform),
      refRemoteIds: refs.map((ref) => ref.remote_id),
    },
  );
};
