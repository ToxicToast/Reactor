import 'reflect-metadata';
import {
  OPENFOODFACTS_PACKAGE,
  OPENFOODFACTS_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: OPENFOODFACTS_PACKAGE,
  protoPath: OPENFOODFACTS_PROTO_FILES,
});
