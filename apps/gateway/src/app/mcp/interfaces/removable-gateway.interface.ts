import type { Observable } from 'rxjs';

export interface RemovableGateway {
  delete(id: string): Observable<unknown>;
  restore(id: string): Observable<unknown>;
}
