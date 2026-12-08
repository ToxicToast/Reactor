import type { Nullable } from '@toxictoast/shared-types';
import { HIERARCHY } from '../constants/index.js';
import { ConflictError, NotFoundError } from '../errors/index.js';
import { Result } from '../classes/index.js';
import type {
  HierarchicalAnemic,
  HierarchyRepository,
} from '../interfaces/index.js';

/** Regeln für jeden Baum: Eltern müssen existieren, keine Schleifen, Löschen und Wiederherstellen nur von unten nach oben. */
export class HierarchyService<TAnemic extends HierarchicalAnemic> {
  constructor(
    private readonly repository: HierarchyRepository<TAnemic>,
    private readonly label: string,
    private readonly maxDepth: number = HIERARCHY.MAX_DEPTH,
  ) {}

  async validateParent(
    parentId: Nullable<TAnemic['id']>,
    nodeId: Nullable<TAnemic['id']> = null,
  ): Promise<Result<void>> {
    if (parentId === null) {
      return Result.ok();
    }

    const parent = await this.repository.findById(parentId);
    if (!parent) {
      return Result.fail(new NotFoundError(this.label, parentId));
    }

    if (nodeId === null) {
      return Result.ok();
    }

    let current: Nullable<TAnemic['id']> = parentId;
    for (let depth = 0; current !== null; depth++) {
      if (current === nodeId) {
        return Result.fail(
          new ConflictError(`${this.label} cannot be moved below itself`),
        );
      }
      if (depth >= this.maxDepth) {
        return Result.fail(
          new ConflictError(
            `${this.label} hierarchy exceeds ${this.maxDepth} levels`,
          ),
        );
      }

      const ancestor: Nullable<TAnemic> = await this.repository.findById(
        current,
        true,
      );
      current = ancestor?.parent_id ?? null;
    }

    return Result.ok();
  }

  async validateRestore(node: TAnemic): Promise<Result<void>> {
    if (node.parent_id === null) {
      return Result.ok();
    }

    const parent = await this.repository.findById(node.parent_id);
    if (!parent) {
      return Result.fail(
        new ConflictError(
          `Parent ${this.label.toLowerCase()} is deleted, restore it first`,
        ),
      );
    }

    return Result.ok();
  }

  async validateDelete(nodeId: TAnemic['id']): Promise<Result<void>> {
    const children = await this.repository.findChildren(nodeId);
    if (children.length > 0) {
      return Result.fail(
        new ConflictError(
          `${this.label} has ${children.length} children and cannot be deleted`,
        ),
      );
    }

    return Result.ok();
  }
}
