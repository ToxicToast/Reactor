/** Antworten der Graph API; alles optional, geprüft wird beim Mappen */

export interface MetaGraphPaging {
  readonly next?: string;
  readonly cursors?: { readonly after?: string };
}

export interface MetaGraphList<T> {
  readonly data?: ReadonlyArray<T>;
  readonly paging?: MetaGraphPaging;
}

export interface MetaAccessToken {
  readonly access_token?: string;
}

export interface MetaPermission {
  readonly permission?: string;
  readonly status?: string;
}

export interface MetaBusiness {
  readonly id?: string;
}

export interface MetaPage {
  readonly id?: string;
  readonly name?: string;
  readonly access_token?: string;
  readonly instagram_business_account?: { readonly id?: string };
}

export interface MetaInstagramUser {
  readonly id?: string;
  readonly username?: string;
  readonly name?: string;
  readonly followers_count?: number;
  readonly media_count?: number;
}

export interface MetaMedia {
  readonly id?: string;
  readonly caption?: string;
  readonly media_product_type?: string;
  readonly permalink?: string;
  readonly timestamp?: string;
  readonly like_count?: number;
  readonly comments_count?: number;
}

export interface MetaInsight {
  readonly name?: string;
  readonly values?: ReadonlyArray<{ readonly value?: number }>;
}

export interface MetaErrorBody {
  readonly error?: {
    readonly message?: string;
    readonly code?: number;
    readonly error_subcode?: number;
  };
}

/** Antwort auf POST /media und /media_publish */
export interface MetaCreated {
  readonly id?: string;
}

export interface MetaContainer {
  readonly status_code?: string;
  readonly status?: string;
}
