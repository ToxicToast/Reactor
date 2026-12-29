import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { firstValueFrom, type Observable } from 'rxjs';
import { isGrpcError } from '../../grpc/functions/index.js';
import { jsonContent } from './json-content.function.js';
import { toolErrorOf } from './tool-error-of.function.js';

/** ruft das Gateway auf; Fehler der Dienste werden zu Tool-Fehlern mit ihrer Meldung */
export const toolResultOf = async <T>(
  call: Observable<T>,
  view: (value: T) => unknown = (value) => value,
): Promise<CallToolResult> => {
  try {
    return jsonContent(view(await firstValueFrom(call)));
  } catch (error) {
    if (isGrpcError(error)) {
      return toolErrorOf(error.details);
    }
    throw error;
  }
};
