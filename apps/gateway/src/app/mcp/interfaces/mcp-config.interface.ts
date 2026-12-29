export interface McpConfig {
  readonly resourceUrl: string;
  /** der Keycloak-Realm, bei dem sich Clients anmelden */
  readonly authorizationServer: string;
}
