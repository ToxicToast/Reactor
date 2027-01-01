import { Module } from '@nestjs/common';
import { provideClass } from '@toxictoast/shared-nest';
import { ActorContext } from '@toxictoast/shared-system';
import { AuditAdminModule } from '../audit/audit-admin.module.js';
import { AuditGateway } from '../audit/audit.gateway.js';
import { AuthModule } from '../auth/auth.module.js';
import type { KeycloakConfig } from '../auth/interfaces/index.js';
import { KeycloakTokenVerifier } from '../auth/services/index.js';
import { BlogModule } from '../blog/blog.module.js';
import { CategoryGateway } from '../blog/categories/category.gateway.js';
import { CommentGateway } from '../blog/comments/comment.gateway.js';
import { MediaGateway } from '../blog/media/media.gateway.js';
import { PostGateway } from '../blog/posts/post.gateway.js';
import { TagGateway } from '../blog/tags/tag.gateway.js';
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
import { InstagramAdminModule } from '../instagram/instagram-admin.module.js';
import { InstagramGateway } from '../instagram/instagram.gateway.js';
import { OpenFoodFactsModule } from '../openfoodfacts/openfoodfacts.module.js';
import { OpenFoodFactsGateway } from '../openfoodfacts/openfoodfacts.gateway.js';
import { PublishingAdminModule } from '../publishing/publishing-admin.module.js';
import { PublishingGateway } from '../publishing/publishing.gateway.js';
import { ReportsAdminModule } from '../reports/reports-admin.module.js';
import { ReportsGateway } from '../reports/reports.gateway.js';
import { BanAdminModule } from '../security/bans/ban-admin.module.js';
import { BanGateway } from '../security/bans/ban.gateway.js';
import { LinkGateway } from '../shortener/link.gateway.js';
import { ShortenerModule } from '../shortener/shortener.module.js';
import { TikTokAdminModule } from '../tiktok/tiktok-admin.module.js';
import { TikTokGateway } from '../tiktok/tiktok.gateway.js';
import { TwitchServiceGateway } from '../twitch/service/twitch-service.gateway.js';
import { TwitchServiceModule } from '../twitch/service/twitch-service.module.js';
import { TwitchAdminModule } from '../twitch/twitch-admin.module.js';
import { TwitchGateway } from '../twitch/twitch.gateway.js';
import { WebhooksAdminModule } from '../webhooks/webhooks-admin.module.js';
import { WebhooksGateway } from '../webhooks/webhooks.gateway.js';
import { YouTubeAdminModule } from '../youtube/youtube-admin.module.js';
import { YouTubeGateway } from '../youtube/youtube.gateway.js';
import { BringGateway } from '../bring/bring.gateway.js';
import { BringModule } from '../bring/bring.module.js';
import { McpController, McpMetadataController } from './controllers/index.js';
import { mcpConfigOf } from './functions/index.js';
import type { McpTools } from './interfaces/index.js';
import { McpAuthorization, McpServerFactory } from './services/index.js';
import {
  AdminTools,
  BlogTools,
  BringTools,
  FoodfolioTools,
  OpenFoodFactsTools,
  PublishingTools,
  SessionTools,
  ShortenerTools,
  SocialTools,
  TwitchTools,
} from './tools/index.js';

const { KEYCLOAK_CONFIG, MCP_CONFIG, MCP_TOOLS } = GATEWAY_TOKENS;

@Module({
  imports: [
    AuthModule,
    FoodfolioModule,
    OpenFoodFactsModule,
    BringModule,
    BlogModule,
    ShortenerModule,
    TwitchAdminModule,
    TwitchServiceModule,
    YouTubeAdminModule,
    InstagramAdminModule,
    TikTokAdminModule,
    PublishingAdminModule,
    ReportsAdminModule,
    AuditAdminModule,
    BanAdminModule,
    WebhooksAdminModule,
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
    provideClass(BringTools, [BringGateway]),
    provideClass(BlogTools, [
      PostGateway,
      CommentGateway,
      CategoryGateway,
      TagGateway,
      MediaGateway,
    ]),
    provideClass(ShortenerTools, [LinkGateway]),
    provideClass(TwitchTools, [TwitchGateway, TwitchServiceGateway]),
    provideClass(SocialTools, [
      YouTubeGateway,
      InstagramGateway,
      TikTokGateway,
    ]),
    provideClass(PublishingTools, [PublishingGateway, ReportsGateway]),
    provideClass(AdminTools, [AuditGateway, BanGateway, WebhooksGateway]),
    {
      provide: MCP_TOOLS,
      inject: [
        SessionTools,
        FoodfolioTools,
        OpenFoodFactsTools,
        BringTools,
        BlogTools,
        ShortenerTools,
        TwitchTools,
        SocialTools,
        PublishingTools,
        AdminTools,
      ],
      useFactory: (...tools: Array<McpTools>) => tools,
    },

    // ── Server ──────────────────────────────────
    provideClass(McpAuthorization, [KeycloakTokenVerifier, MCP_CONFIG]),
    provideClass(McpServerFactory, [MCP_TOOLS]),
  ],
})
export class McpModule {}
