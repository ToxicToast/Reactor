import type { Observable } from 'rxjs';

/** verbundene Konten einer Plattform; die Gateways nennen die Methoden unterschiedlich */
export interface McpConnectionCalls {
  list(): Observable<unknown>;
  disconnect(id: string): Observable<unknown>;
}
