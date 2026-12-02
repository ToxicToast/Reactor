export interface LocalTime {
  /** ISO: 1 = Montag … 7 = Sonntag */
  readonly weekday: number;
  /** 0 bis 23 */
  readonly hour: number;
}
