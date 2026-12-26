export interface ProtectedResourceMetadata {
  readonly resource: string;
  readonly authorization_servers: ReadonlyArray<string>;
  readonly scopes_supported: ReadonlyArray<string>;
  readonly bearer_methods_supported: ReadonlyArray<string>;
  readonly resource_name: string;
}
