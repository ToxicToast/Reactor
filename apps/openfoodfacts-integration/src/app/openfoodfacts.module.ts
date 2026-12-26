import { Module } from '@nestjs/common';
import { OpenFoodFactsGrpcController } from '@toxictoast/openfoodfacts-api';
import {
  GetOpenFoodFactsProductUseCase,
  RefreshOpenFoodFactsProductUseCase,
} from '@toxictoast/openfoodfacts-application';
import { OpenFoodFactsProductFactory } from '@toxictoast/openfoodfacts-domain';
import {
  OpenFoodFactsApiSource,
  openfoodfactsConfigFromEnv,
  TypeOrmOpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-infrastructure';
import { DomainPersistence } from '@toxictoast/shared-application';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { OPENFOODFACTS_INTEGRATION_TOKENS } from './constants/index.js';

const {
  OPENFOODFACTS_CONFIG,
  OPENFOODFACTS_PRODUCT_REPOSITORY,
  OPENFOODFACTS_SOURCE,
} = OPENFOODFACTS_INTEGRATION_TOKENS;
const { DOMAIN_CONTEXT } = TOKENS;

@Module({
  controllers: [OpenFoodFactsGrpcController],
  providers: [
    // ── Configs ───────────────────────────────
    {
      provide: OPENFOODFACTS_CONFIG,
      useFactory: () => openfoodfactsConfigFromEnv(),
    },

    // ── Domain ──────────────────────────────────
    provideClass(OpenFoodFactsProductFactory, [DOMAIN_CONTEXT]),

    // ── Infrastructure ──────────────────────────
    provideClass(
      TypeOrmOpenFoodFactsProductRepository,
      DATABASE_INJECT,
      OPENFOODFACTS_PRODUCT_REPOSITORY,
    ),
    provideClass(
      OpenFoodFactsApiSource,
      [OPENFOODFACTS_CONFIG],
      OPENFOODFACTS_SOURCE,
    ),

    // ── Use Cases ───────────────────────────────
    provideClass(GetOpenFoodFactsProductUseCase, [
      OpenFoodFactsProductFactory,
      OPENFOODFACTS_PRODUCT_REPOSITORY,
      OPENFOODFACTS_SOURCE,
      DomainPersistence,
    ]),
    provideClass(RefreshOpenFoodFactsProductUseCase, [
      OpenFoodFactsProductFactory,
      OPENFOODFACTS_PRODUCT_REPOSITORY,
      OPENFOODFACTS_SOURCE,
      DomainPersistence,
    ]),
  ],
})
export class OpenFoodFactsModule {}
