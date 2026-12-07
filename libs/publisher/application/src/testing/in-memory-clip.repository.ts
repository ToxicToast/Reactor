import { paginate } from '@toxictoast/shared-application/testing';
import {
  isLinkPending,
  isPurgeDue,
  isTargetDue,
  type ClipAnemic,
  type ClipId,
  type ClipRepository,
  type Platform,
  type PostRef,
} from '@toxictoast/publisher-domain';
import type { Nullable, Optional } from '@toxictoast/shared-types';

export class InMemoryClipRepository implements ClipRepository {
  readonly items = new Map<ClipId, ClipAnemic>();

  async save(anemic: ClipAnemic): Promise<ClipAnemic> {
    this.items.set(anemic.id, anemic);
    return anemic;
  }

  async findById(
    id: ClipId,
    withDeleted = false,
  ): Promise<Nullable<ClipAnemic>> {
    const clip = this.items.get(id) ?? null;
    if (clip && !withDeleted && clip.deleted_at !== null) {
      return null;
    }
    return clip;
  }

  async findList(
    limit?: Optional<number>,
    offset?: Optional<number>,
    withDeleted = false,
  ): Promise<Array<ClipAnemic>> {
    const clips = [...this.items.values()]
      .filter((clip) => withDeleted || clip.deleted_at === null)
      .sort((a, b) => b.publish_at.getTime() - a.publish_at.getTime());
    return paginate(clips, limit, offset);
  }

  async findDue(now: Date, limit: number): Promise<Array<ClipAnemic>> {
    return [...this.items.values()]
      .filter((clip) => {
        return clip.targets.some((target) => isTargetDue(clip, target, now));
      })
      .sort((a, b) => a.publish_at.getTime() - b.publish_at.getTime())
      .slice(0, limit);
  }

  async findPurgeable(now: Date, limit: number): Promise<Array<ClipAnemic>> {
    return [...this.items.values()]
      .filter((clip) => {
        return clip.deleted_at === null && isPurgeDue(clip, now);
      })
      .sort((a, b) => a.created_at.getTime() - b.created_at.getTime())
      .slice(0, limit);
  }

  async hasPost(ref: PostRef): Promise<boolean> {
    return [...this.items.values()].some((clip) => {
      return clip.targets.some((target) => {
        return (
          target.platform === ref.platform &&
          target.post_remote_id === ref.remote_id
        );
      });
    });
  }

  async findUnlinked(
    platform: Platform,
    since: Date,
    limit: number,
  ): Promise<Array<ClipAnemic>> {
    return [...this.items.values()]
      .filter((clip) => {
        return (
          clip.deleted_at === null &&
          clip.targets.some((target) => {
            return target.platform === platform && isLinkPending(target, since);
          })
        );
      })
      .sort((a, b) => a.publish_at.getTime() - b.publish_at.getTime())
      .slice(0, limit);
  }
}
