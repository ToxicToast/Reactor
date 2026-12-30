import type { ShoppingNeed } from '@toxictoast/bring-domain';
import type { ShoppingNeedSource } from '../interfaces/index.js';

export class FakeShoppingNeedSource implements ShoppingNeedSource {
  items: Array<ShoppingNeed> = [];

  async needs(): Promise<Array<ShoppingNeed>> {
    return [...this.items];
  }
}
