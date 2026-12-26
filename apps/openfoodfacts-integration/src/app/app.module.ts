import { Module } from '@nestjs/common';
import {
  openfoodfactsMigrations,
  openfoodfactsSchemas,
} from '@toxictoast/openfoodfacts-infrastructure';
import {
  HealthModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { OpenFoodFactsModule } from './openfoodfacts.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: openfoodfactsSchemas,
      migrations: openfoodfactsMigrations,
    }),
    HealthModule.forRoot({ database: true }),
    /** keine Events: die Outbox bleibt leer */
    MetricsModule.forRoot({ outbox: false, consumer: false }),
    OpenFoodFactsModule,
  ],
})
export class AppModule {}
