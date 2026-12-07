import {
  CLIP_LIMITS,
  ClipStatuses,
  ClipTargetStatuses,
  ClipUploadStatuses,
  type ClipAnemic,
  type ClipRepository,
  type Platform,
  type PostRef,
} from '@toxictoast/publisher-domain';
import {
  TypeOrmTableRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable, Optional } from '@toxictoast/shared-types';
import { In, type DataSource, type SelectQueryBuilder } from 'typeorm';
import type { ClipRow, ClipTargetRow } from '../interfaces/index.js';
import { ClipMapper } from '../mappers/index.js';
import { ClipSchema, ClipTargetSchema } from '../schemas/index.js';

export class TypeOrmClipRepository
  extends TypeOrmTableRepository<ClipRow>
  implements ClipRepository
{
  private readonly mapper = new ClipMapper();

  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, ClipSchema);
  }

  /** Ziele werden ersetzt; DomainPersistence schreibt in einer Transaktion */
  async save(anemic: ClipAnemic): Promise<ClipAnemic> {
    await this.repository().save(this.mapper.toRow(anemic));
    const targets = this.repositoryOf(ClipTargetSchema);
    await targets.delete({ clip_id: anemic.id });
    const rows = this.mapper.toTargetRows(anemic);
    if (rows.length > 0) {
      await targets.insert(rows);
    }
    return anemic;
  }

  async findById(
    id: ClipAnemic['id'],
    withDeleted = false,
  ): Promise<Nullable<ClipAnemic>> {
    const [clip] = await this.withTargets(
      await this.query(withDeleted).andWhere('c.id = :id', { id }).getMany(),
    );
    return clip ?? null;
  }

  async findList(
    limit?: Optional<number>,
    offset?: Optional<number>,
    withDeleted = false,
  ): Promise<Array<ClipAnemic>> {
    return this.withTargets(
      await this.query(withDeleted)
        .orderBy('c.publish_at', 'DESC')
        .take(limit)
        .skip(offset)
        .getMany(),
    );
  }

  async findDue(now: Date, limit: number): Promise<Array<ClipAnemic>> {
    const targets = ClipTargetSchema.options.tableName;
    return this.withTargets(
      await this.query(false)
        .andWhere('c.status NOT IN (:...inactive)', {
          inactive: [ClipStatuses.DRAFT, ClipStatuses.CANCELLED],
        })
        .andWhere('c.upload_status = :ready', {
          ready: ClipUploadStatuses.READY,
        })
        .andWhere('c.publish_at <= :now', { now })
        .andWhere(
          `EXISTS (SELECT 1 FROM ${targets} t WHERE t.clip_id = c.id AND (
            (t.status = :pending AND (t.next_attempt_at IS NULL OR t.next_attempt_at <= :now))
            OR (t.status = :publishing AND t.lease_expires_at <= :now)))`,
          {
            pending: ClipTargetStatuses.PENDING,
            publishing: ClipTargetStatuses.PUBLISHING,
          },
        )
        .orderBy('c.publish_at', 'ASC')
        .take(limit)
        .getMany(),
    );
  }

  /** dieselben Regeln wie isPurgeDue, als Vorauswahl in SQL */
  async findPurgeable(now: Date, limit: number): Promise<Array<ClipAnemic>> {
    const targets = ClipTargetSchema.options.tableName;
    return this.withTargets(
      await this.query(false)
        .andWhere('c.upload_status <> :purged', {
          purged: ClipUploadStatuses.PURGED,
        })
        .andWhere(
          `(c.status = :cancelled
            OR (c.upload_status = :uploadPending AND c.created_at <= :pendingBefore)
            OR (c.status = :published AND NOT EXISTS (
              SELECT 1 FROM ${targets} t WHERE t.clip_id = c.id
              AND (t.published_at IS NULL OR t.published_at > :publishedBefore))))`,
          {
            cancelled: ClipStatuses.CANCELLED,
            uploadPending: ClipUploadStatuses.PENDING,
            pendingBefore: new Date(
              now.getTime() - CLIP_LIMITS.PURGE_PENDING_AFTER_MS,
            ),
            published: ClipStatuses.PUBLISHED,
            publishedBefore: new Date(
              now.getTime() - CLIP_LIMITS.PURGE_PUBLISHED_AFTER_MS,
            ),
          },
        )
        .orderBy('c.created_at', 'ASC')
        .take(limit)
        .getMany(),
    );
  }

  async hasPost(ref: PostRef): Promise<boolean> {
    const linked = await this.repositoryOf(ClipTargetSchema).count({
      where: { platform: ref.platform, post_remote_id: ref.remote_id },
    });
    return linked > 0;
  }

  async findUnlinked(
    platform: Platform,
    since: Date,
    limit: number,
  ): Promise<Array<ClipAnemic>> {
    const targets = ClipTargetSchema.options.tableName;
    return this.withTargets(
      await this.query(false)
        .andWhere(
          `EXISTS (SELECT 1 FROM ${targets} t WHERE t.clip_id = c.id
            AND t.platform = :platform AND t.status = :published
            AND t.post_remote_id IS NULL AND t.published_at >= :since)`,
          {
            platform,
            published: ClipTargetStatuses.PUBLISHED,
            since,
          },
        )
        .orderBy('c.publish_at', 'ASC')
        .take(limit)
        .getMany(),
    );
  }

  private query(withDeleted: boolean): SelectQueryBuilder<ClipRow> {
    const query = this.repository().createQueryBuilder('c');
    if (!withDeleted) {
      query.andWhere('c.deleted_at IS NULL');
    }
    return query;
  }

  /** die Ziele aller Clips in einer Abfrage */
  private async withTargets(
    rows: ReadonlyArray<ClipRow>,
  ): Promise<Array<ClipAnemic>> {
    if (rows.length === 0) {
      return [];
    }
    const targets = await this.repositoryOf(ClipTargetSchema).find({
      where: { clip_id: In(rows.map((row) => row.id)) },
    });
    const byClip = new Map<string, Array<ClipTargetRow>>();
    for (const target of targets) {
      const entries = byClip.get(target.clip_id) ?? [];
      entries.push(target);
      byClip.set(target.clip_id, entries);
    }
    return rows.map((row) => {
      return this.mapper.toAnemic(row, byClip.get(row.id) ?? []);
    });
  }
}
