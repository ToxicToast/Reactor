import type { Nullable } from '@toxictoast/shared-types';

/** ein Artikel auf der Bring!-Liste; Bring! erkennt Artikel am Namen */
export interface BringArticle {
  readonly name: string;
  /** steht in Bring! unter dem Namen, z. B. "16 Dose" */
  readonly specification: string;
}

/** die Bring!-Liste: offen und zuletzt abgehakt */
export interface BringListItems {
  readonly purchase: ReadonlyArray<BringArticle>;
  readonly recently: ReadonlyArray<BringArticle>;
}

/** was Foodfolio braucht, mit aufgelösten Namen */
export interface ShoppingNeed {
  readonly name: string;
  readonly quantity: number;
  /** die Verpackung der ersten Variante, z. B. "Dose"; null ohne Verpackung */
  readonly packaging: Nullable<string>;
}

/** was ein Sync in Bring! ändert */
export interface BringSyncPlan {
  readonly save: ReadonlyArray<BringArticle>;
  /** Namen der Artikel, die entfernt werden */
  readonly remove: ReadonlyArray<string>;
}
