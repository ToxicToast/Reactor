/** was jede Integration für ihre fälligen Beiträge meldet */
export interface PlatformMetricsSync {
  readonly observed: number;
  readonly failed: number;
}
