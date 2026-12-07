/** Byte-Bereich eines Stücks, beide Enden einschließlich */
export interface TikTokUploadChunk {
  readonly first: number;
  readonly last: number;
}
