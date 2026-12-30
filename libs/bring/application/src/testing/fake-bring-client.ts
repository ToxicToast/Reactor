import type { BringArticle, BringListItems } from '@toxictoast/bring-domain';
import type { BringClient } from '../interfaces/index.js';

/** Name → Spezifikation, getrennt nach offen und abgehakt */
export class FakeBringClient implements BringClient {
  readonly purchase = new Map<string, string>();
  readonly recently = new Map<string, string>();

  async items(): Promise<BringListItems> {
    return {
      purchase: this.articlesOf(this.purchase),
      recently: this.articlesOf(this.recently),
    };
  }

  async save(article: BringArticle): Promise<void> {
    this.recently.delete(article.name);
    this.purchase.set(article.name, article.specification);
  }

  async remove(name: string): Promise<void> {
    this.purchase.delete(name);
    this.recently.delete(name);
  }

  /** wie Abhaken in der App */
  check(name: string): void {
    const specification = this.purchase.get(name);
    if (specification === undefined) {
      return;
    }
    this.purchase.delete(name);
    this.recently.set(name, specification);
  }

  private articlesOf(
    articles: ReadonlyMap<string, string>,
  ): Array<BringArticle> {
    return [...articles.entries()].map(([name, specification]) => {
      return { name, specification };
    });
  }
}
