import { Module } from '@nestjs/common';
import { provideClass } from '@toxictoast/shared-nest';
import { ActorContext } from '@toxictoast/shared-system';
import { AuthModule } from '../auth/auth.module.js';
import type { KeycloakConfig } from '../auth/interfaces/index.js';
import { KeycloakTokenVerifier } from '../auth/services/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { FoodfolioModule } from '../foodfolio/foodfolio.module.js';
import { ItemGateway } from '../foodfolio/items/item.gateway.js';
import { LocationGateway } from '../foodfolio/locations/location.gateway.js';
import { ShoppingGateway } from '../foodfolio/shopping/shopping.gateway.js';
import { ItemDetailGateway } from '../foodfolio/stock/item-detail.gateway.js';
import { OpenFoodFactsModule } from '../openfoodfacts/openfoodfacts.module.js';
import { OpenFoodFactsGateway } from '../openfoodfacts/openfoodfacts.gateway.js';
import { McpController, McpMetadataController } from './controllers/index.js';
import { mcpConfigOf } from './functions/index.js';
import type { McpTools } from './interfaces/index.js';
import { McpAuthorization, McpServerFactory } from './services/index.js';
import {
  FoodfolioTools,
  OpenFoodFactsTools,
  SessionTools,
} from './tools/index.js';

const { KEYCLOAK_CONFIG, MCP_CONFIG, MCP_TOOLS } = GATEWAY_TOKENS;

@Module({
  imports: [AuthModule, FoodfolioModule, OpenFoodFactsModule],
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
    provideClass(FoodfolioTools, [
      ItemGateway,
      ItemDetailGateway,
      ShoppingGateway,
      LocationGateway,
      OpenFoodFactsGateway,
    ]),
    provideClass(OpenFoodFactsTools, [OpenFoodFactsGateway]),
    {
      provide: MCP_TOOLS,
      inject: [SessionTools, FoodfolioTools, OpenFoodFactsTools],
      useFactory: (...tools: Array<McpTools>) => tools,
    },

    // ── Server ──────────────────────────────────
    provideClass(McpAuthorization, [KeycloakTokenVerifier, MCP_CONFIG]),
    provideClass(McpServerFactory, [MCP_TOOLS]),
  ],
})
export class McpModule {}
