/** Antworten und Anfragen der TikTok API; Antworten alles optional, geprüft wird beim Mappen */

export interface TikTokErrorBody {
  readonly code?: string;
  readonly message?: string;
  readonly log_id?: string;
}

export interface TikTokApiResponse<T> {
  readonly data?: T;
  readonly error?: TikTokErrorBody;
}

/** /v2/oauth/token/; im Fehlerfall nur error, error_description und log_id */
export interface TikTokTokenResponse {
  readonly access_token?: string;
  readonly expires_in?: number;
  readonly refresh_token?: string;
  readonly refresh_expires_in?: number;
  readonly open_id?: string;
  readonly scope?: string;
  readonly token_type?: string;
  readonly error?: string;
  readonly error_description?: string;
  readonly log_id?: string;
}

export interface TikTokApiUser {
  readonly open_id?: string;
  readonly username?: string;
  readonly display_name?: string;
  readonly follower_count?: number;
  readonly video_count?: number;
}

export interface TikTokUserInfo {
  readonly user?: TikTokApiUser;
}

export interface TikTokApiVideo {
  readonly id?: string;
  readonly title?: string;
  readonly video_description?: string;
  readonly share_url?: string;
  /** Unix-Zeit in Sekunden */
  readonly create_time?: number;
  /** Sekunden */
  readonly duration?: number;
  readonly view_count?: number;
  readonly like_count?: number;
  readonly comment_count?: number;
  readonly share_count?: number;
}

export interface TikTokVideoList {
  readonly videos?: ReadonlyArray<TikTokApiVideo>;
  /** Zeitstempel für die nächste Seite */
  readonly cursor?: number;
  readonly has_more?: boolean;
}

export interface TikTokVideoQuery {
  readonly videos?: ReadonlyArray<TikTokApiVideo>;
}

export interface TikTokVideoListRequest {
  readonly max_count: number;
  readonly cursor?: number;
}

export interface TikTokVideoQueryRequest {
  readonly filters: { readonly video_ids: ReadonlyArray<string> };
}

export interface TikTokInboxInitRequest {
  readonly source_info: {
    readonly source: string;
    readonly video_size: number;
    readonly chunk_size: number;
    readonly total_chunk_count: number;
  };
}

/** upload_url gilt eine Stunde */
export interface TikTokInboxInit {
  readonly publish_id?: string;
  readonly upload_url?: string;
}

export interface TikTokPublishStatusRequest {
  readonly publish_id: string;
}

export interface TikTokPublishStatus {
  readonly status?: string;
  readonly fail_reason?: string;
  readonly uploaded_bytes?: number;
  /** erst nach dem Posten und der Moderation; als Text, siehe tiktokBodyOf */
  readonly publicaly_available_post_id?: ReadonlyArray<string>;
}
