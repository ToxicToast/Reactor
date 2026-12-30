import type { BringArticle } from '@toxictoast/bring-domain';
import type { BringLinkStore } from '../interfaces/index.js';

export class InMemoryBringLinkStore implements BringLinkStore {
  readonly items = new Map<string, string>();

  async findAll(): Promise<Array<BringArticle>> {
    return [...this.items.entries()].map(([name, specification]) => {
      return { name, specification };
    });
  }

  async save(article: BringArticle): Promise<void> {
    this.items.set(article.name, article.specification);
  }

  async remove(name: string): Promise<void> {
    this.items.delete(name);
  }
}
