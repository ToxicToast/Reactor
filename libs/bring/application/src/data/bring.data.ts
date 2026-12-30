/** wie viele Artikel ein Sync in Bring! geschrieben und entfernt hat */
export interface SyncBringOutput {
  readonly saved: number;
  readonly removed: number;
}
