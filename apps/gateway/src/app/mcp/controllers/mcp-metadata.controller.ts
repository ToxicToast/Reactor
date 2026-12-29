import { Controller, Get, Inject } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { GATEWAY_TOKENS } from '../../constants/index.js';
import { MCP_PATHS } from '../constants/index.js';
import { protectedResourceMetadataOf } from '../functions/index.js';
import type {
  McpConfig,
  ProtectedResourceMetadata,
} from '../interfaces/index.js';

/** RFC 9728; unter dem Pfad des Endpunkts und für ältere Clients an der Wurzel */
@ApiExcludeController()
@Controller(MCP_PATHS.PROTECTED_RESOURCE)
export class McpMetadataController {
  constructor(
    @Inject(GATEWAY_TOKENS.MCP_CONFIG)
    private readonly config: McpConfig,
  ) {}

  @Get()
  root(): ProtectedResourceMetadata {
    return protectedResourceMetadataOf(this.config);
  }

  @Get(MCP_PATHS.ENDPOINT)
  endpoint(): ProtectedResourceMetadata {
    return protectedResourceMetadataOf(this.config);
  }
}
