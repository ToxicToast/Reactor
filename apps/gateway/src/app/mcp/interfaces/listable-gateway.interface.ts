import type { Observable } from 'rxjs';
import type { McpListRequest } from '../data/index.js';

export interface ListableGateway {
  list(request: McpListRequest): Observable<unknown>;
}
