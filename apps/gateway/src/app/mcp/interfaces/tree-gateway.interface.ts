import type { Observable } from 'rxjs';
import type { McpParentRequest } from '../data/index.js';

export interface TreeGateway {
  changeParent(request: McpParentRequest): Observable<unknown>;
}
