import type { BringArticle, BringListItems } from '@toxictoast/bring-domain';

/** Port zur Bring!-Liste; welche Liste, legt der Adapter fest */
export interface BringClient {
  items(): Promise<BringListItems>;
  /** legt an oder überschreibt die Spezifikation; ein abgehakter Artikel kommt zurück auf die Liste */
  save(article: BringArticle): Promise<void>;
  remove(name: string): Promise<void>;
}
