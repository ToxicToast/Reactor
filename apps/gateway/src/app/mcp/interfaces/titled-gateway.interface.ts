import type { Observable } from 'rxjs';
import type { McpTitleRequest } from '../data/index.js';
import type { GettableGateway } from './gettable-gateway.interface.js';
import type { ListableGateway } from './listable-gateway.interface.js';
import type { RemovableGateway } from './removable-gateway.interface.js';
import type { RenamableGateway } from './renamable-gateway.interface.js';

/** Stammdaten, die nur aus einem Titel bestehen: Läden, Marken, Verpackungen */
export interface TitledGateway
  extends ListableGateway, GettableGateway, RenamableGateway, RemovableGateway {
  create(request: McpTitleRequest): Observable<unknown>;
}
