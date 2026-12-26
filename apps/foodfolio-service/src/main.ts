import 'reflect-metadata';
import {
  FOODFOLIO_PACKAGE,
  FOODFOLIO_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: FOODFOLIO_PACKAGE,
  protoPath: FOODFOLIO_PROTO_FILES,
});
