import type { UseCase } from '@toxictoast/shared-application';
import { bringArticlesOf, bringSyncPlanOf } from '@toxictoast/bring-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { SyncBringOutput } from '../data/index.js';
import type {
  BringClient,
  BringLinkStore,
  ShoppingNeedSource,
} from '../interfaces/index.js';

/** schreibt die Foodfolio-Einkaufsliste nach Bring!; zurück geht nichts */
export class SyncBringUseCase implements UseCase<void, SyncBringOutput> {
  constructor(
    private readonly source: ShoppingNeedSource,
    private readonly bring: BringClient,
    private readonly links: BringLinkStore,
  ) {}

  async execute(): Promise<Result<SyncBringOutput>> {
    const [needs, list, links] = await Promise.all([
      this.source.needs(),
      this.bring.items(),
      this.links.findAll(),
    ]);
    const plan = bringSyncPlanOf(bringArticlesOf(needs), links, list);

    for (const article of plan.save) {
      await this.bring.save(article);
      await this.links.save(article);
    }
    for (const name of plan.remove) {
      await this.bring.remove(name);
      await this.links.remove(name);
    }

    return Result.ok({
      saved: plan.save.length,
      removed: plan.remove.length,
    });
  }
}
