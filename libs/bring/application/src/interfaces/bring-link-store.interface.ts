import type { BringArticle } from '@toxictoast/bring-domain';

/** die Artikel, die die Integration selbst in Bring! angelegt hat, mit der zuletzt geschriebenen Spezifikation */
export interface BringLinkStore {
  findAll(): Promise<Array<BringArticle>>;
  save(article: BringArticle): Promise<void>;
  remove(name: string): Promise<void>;
}
