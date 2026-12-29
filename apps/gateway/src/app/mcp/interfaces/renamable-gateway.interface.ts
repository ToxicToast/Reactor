import type { Observable } from 'rxjs';
import type { McpRenameRequest } from '../data/index.js';

export interface RenamableGateway {
  update(request: McpRenameRequest): Observable<unknown>;
}
