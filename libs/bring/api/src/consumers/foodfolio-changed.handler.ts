import { Injectable, Logger } from '@nestjs/common';
import { SyncBringUseCase } from '@toxictoast/bring-application';

/** jede Änderung an Bestand, Items oder Einkaufsliste in Foodfolio schreibt die Liste neu nach Bring! */
@Injectable()
export class FoodfolioChangedHandler {
  private readonly logger = new Logger(FoodfolioChangedHandler.name);

  constructor(private readonly syncBringUseCase: SyncBringUseCase) {}

  async handle(): Promise<void> {
    const result = await this.syncBringUseCase.execute();
    if (result.isFailure) {
      this.logger.warn(`Bring! sync failed: ${result.error.message}`);
      return;
    }
    this.logger.log(
      `Bring! synced: ${result.value.saved} saved, ${result.value.removed} removed`,
    );
  }
}
