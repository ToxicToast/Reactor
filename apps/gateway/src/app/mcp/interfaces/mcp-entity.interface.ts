/** ein Ding, für das Tools registriert werden; prefix bildet den Anfang des Tool-Namens */
export interface McpEntity {
  readonly prefix: string;
  readonly singular: string;
  readonly plural: string;
}
