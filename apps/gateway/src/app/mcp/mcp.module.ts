import { Module } from '@nestjs/common';
import { provideClass } from '@toxictoast/shared-nest';
import { ActorContext } from '@toxictoast/shared-system';
import { AuthModule } from '../auth/auth.module.js';
import type { KeycloakConfig } from '../auth/interfaces/index.js';
import { KeycloakTokenVerifier } from '../auth/services/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { McpController, McpMetadataController } from './controllers/index.js';
import { mcpConfigOf } from './functions/index.js';
import type { McpTools } from './interfaces/index.js';
import { McpAuthorization, McpServerFactory } from './services/index.js';
import { SessionTools } from './tools/index.js';

const { KEYCLOAK_CONFIG, MCP_CONFIG, MCP_TOOLS } = GATEWAY_TOKENS;

@Module({
  imports: [AuthModule],
  controllers: [McpMetadataController, McpController],
  providers: [
    // ── Configs ─────────────────────────────────
    {
      provide: MCP_CONFIG,
      inject: [KEYCLOAK_CONFIG],
      useFactory: (keycloak: KeycloakConfig) => mcpConfigOf(keycloak),
    },

    // ── Tools ───────────────────────────────────
    provideClass(SessionTools, [ActorContext]),
    {
      provide: MCP_TOOLS,
      inject: [SessionTools],
      useFactory: (...tools: Array<McpTools>) => tools,
    },

    // ── Server ──────────────────────────────────
    provideClass(McpAuthorization, [KeycloakTokenVerifier, MCP_CONFIG]),
    provideClass(McpServerFactory, [MCP_TOOLS]),
  ],
})
export class McpModule {}
