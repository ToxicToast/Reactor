import { Module } from '@nestjs/common';
import {
  BringGrpcController,
  FoodfolioChangedHandler,
} from '@toxictoast/bring-api';
import { SyncBringUseCase } from '@toxictoast/bring-application';
import {
  BringShoppingClient,
  bringConfigFromEnv,
  TypeOrmBringLinkStore,
} from '@toxictoast/bring-infrastructure';
import {
  FOODFOLIO_GRPC_CLIENT,
  GRPC_CLIENT_ENV,
} from '@toxictoast/contracts-grpc';
import {
  FOODFOLIO_PACKAGE,
  FOODFOLIO_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import {
  DATABASE_INJECT,
  GrpcClientModule,
  provideClass,
  TOKENS,
} from '@toxictoast/shared-nest';
import { CorrelationContext, uuidEnv } from '@toxictoast/shared-system';
import {
  BRING_INTEGRATION_ENV,
  BRING_INTEGRATION_TOKENS,
} from './constants/index.js';
import { FoodfolioShoppingNeedSource } from './services/index.js';

const {
  ACTOR_ID,
  BRING_CLIENT,
  BRING_CONFIG,
  BRING_LINK_STORE,
  SHOPPING_NEED_SOURCE,
} = BRING_INTEGRATION_TOKENS;
const { CLOCK } = TOKENS;

@Module({
  imports: [
    GrpcClientModule.register({
      name: FOODFOLIO_GRPC_CLIENT,
      package: FOODFOLIO_PACKAGE,
      protoPath: FOODFOLIO_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.FOODFOLIO,
    }),
  ],
  controllers: [BringGrpcController],
  providers: [
    // ── Configs ───────────────────────────────
    {
      provide: BRING_CONFIG,
      useFactory: () => bringConfigFromEnv(),
    },
    {
      provide: ACTOR_ID,
      useFactory: () => uuidEnv(BRING_INTEGRATION_ENV.ACTOR_ID),
    },

    // ── Infrastructure ──────────────────────────
    provideClass(BringShoppingClient, [BRING_CONFIG], BRING_CLIENT),
    provideClass(
      TypeOrmBringLinkStore,
      [...DATABASE_INJECT, CLOCK],
      BRING_LINK_STORE,
    ),
    provideClass(
      FoodfolioShoppingNeedSource,
      [FOODFOLIO_GRPC_CLIENT, ACTOR_ID, CorrelationContext],
      SHOPPING_NEED_SOURCE,
    ),

    // ── Use Cases ───────────────────────────────
    provideClass(SyncBringUseCase, [
      SHOPPING_NEED_SOURCE,
      BRING_CLIENT,
      BRING_LINK_STORE,
    ]),

    // ── Consumers ───────────────────────────────
    FoodfolioChangedHandler,
  ],
  exports: [FoodfolioChangedHandler],
})
export class BringModule {}
