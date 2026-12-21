import { Injectable, Logger } from '@nestjs/common';
import { CompleteShoppingEntriesUseCase } from '@toxictoast/foodfolio-application';
import type { ItemId } from '@toxictoast/foodfolio-domain';
import { isUuid, readPayload } from '@toxictoast/shared-kernel';

/** Ein Kauf hakt die offenen Einträge seines Items auf der Einkaufsliste ab. */
@Injectable()
export class ItemPurchasedHandler {
  private readonly logger = new Logger(ItemPurchasedHandler.name);

  constructor(
    private readonly completeShoppingEntriesUseCase: CompleteShoppingEntriesUseCase,
  ) {}

  async handle(payload: unknown): Promise<void> {
    const itemId = readPayload(payload, (reader) => reader.string('item_id'));
    if (itemId.isFailure) {
      this.logger.warn(
        `Ignoring invalid foodfolio.item_detail.purchased payload: ${itemId.error.message}`,
      );
      return;
    }
    if (!isUuid(itemId.value)) {
      this.logger.warn(`Ignoring purchase for invalid item id ${itemId.value}`);
      return;
    }

    const result = await this.completeShoppingEntriesUseCase.execute({
      item_id: itemId.value.toLowerCase() as ItemId,
    });
    if (result.isFailure) {
      this.logger.warn(
        `Shopping entries for item ${itemId.value} not checked off: ${result.error.message}`,
      );
    }
  }
}
