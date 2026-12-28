import { Module } from '@nestjs/common';
import { provideClass } from '@toxictoast/shared-nest';
import { ActorContext } from '@toxictoast/shared-system';
import { AuthModule } from '../auth/auth.module.js';
import type { KeycloakConfig } from '../auth/interfaces/index.js';
import { KeycloakTokenVerifier } from '../auth/services/index.js';
import { BlogModule } from '../blog/blog.module.js';
import { CategoryGateway } from '../blog/categories/category.gateway.js';
import { CommentGateway } from '../blog/comments/comment.gateway.js';
import { PostGateway } from '../blog/posts/post.gateway.js';
import { TagGateway } from '../blog/tags/tag.gateway.js';
import { MediaGateway } from '../blog/media/media.gateway.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { FoodfolioCategoryGateway } from '../foodfolio/categories/foodfolio-category.gateway.js';
import { CompanyGateway } from '../foodfolio/companies/company.gateway.js';
import { FoodfolioModule } from '../foodfolio/foodfolio.module.js';
import { ItemGateway } from '../foodfolio/items/item.gateway.js';
import { LocationGateway } from '../foodfolio/locations/location.gateway.js';
import { PackagingGateway } from '../foodfolio/packagings/packaging.gateway.js';
import { ShoppingGateway } from '../foodfolio/shopping/shopping.gateway.js';
import { ItemDetailGateway } from '../foodfolio/stock/item-detail.gateway.js';
import { WarehouseGateway } from '../foodfolio/warehouses/warehouse.gateway.js';
import { OpenFoodFactsModule } from '../openfoodfacts/openfoodfacts.module.js';
import { OpenFoodFactsGateway } from '../openfoodfacts/openfoodfacts.gateway.js';
import { LinkGateway } from '../shortener/link.gateway.js';
import { ShortenerModule } from '../shortener/shortener.module.js';
import { McpController, McpMetadataController } from './controllers/index.js';
import { mcpConfigOf } from './functions/index.js';
import type { McpTools } from './interfaces/index.js';
import { McpAuthorization, McpServerFactory } from './services/index.js';
import {
  BlogTools,
  FoodfolioTools,
  OpenFoodFactsTools,
  SessionTools,
  ShortenerTools,
} from './tools/index.js';

const { KEYCLOAK_CONFIG, MCP_CONFIG, MCP_TOOLS } = GATEWAY_TOKENS;

@Module({
  imports: [
    AuthModule,
    FoodfolioModule,
    OpenFoodFactsModule,
    BlogModule,
    ShortenerModule,
  ],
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
      WarehouseGateway,
      CompanyGateway,
      PackagingGateway,
      FoodfolioCategoryGateway,
      LocationGateway,
      ItemGateway,
      ItemDetailGateway,
      ShoppingGateway,
      OpenFoodFactsGateway,
    ]),
    provideClass(OpenFoodFactsTools, [OpenFoodFactsGateway]),
    provideClass(BlogTools, [
      PostGateway,
      CommentGateway,
      CategoryGateway,
      TagGateway,
      MediaGateway,
    ]),
    provideClass(ShortenerTools, [LinkGateway]),
    {
      provide: MCP_TOOLS,
      inject: [
        SessionTools,
        FoodfolioTools,
        OpenFoodFactsTools,
        BlogTools,
        ShortenerTools,
      ],
      useFactory: (...tools: Array<McpTools>) => tools,
    },

    // ── Server ──────────────────────────────────
    provideClass(McpAuthorization, [KeycloakTokenVerifier, MCP_CONFIG]),
    provideClass(McpServerFactory, [MCP_TOOLS]),
  ],
})
export class McpModule {}
