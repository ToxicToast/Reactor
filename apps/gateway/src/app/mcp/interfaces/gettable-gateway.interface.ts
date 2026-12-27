import type { Observable } from 'rxjs';
import type { McpGetRequest } from '../data/index.js';

export interface GettableGateway {
  get(request: McpGetRequest): Observable<unknown>;
}
