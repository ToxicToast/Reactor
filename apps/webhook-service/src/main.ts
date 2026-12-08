import 'reflect-metadata';
import {
  WEBHOOK_PACKAGE,
  WEBHOOK_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: WEBHOOK_PACKAGE,
  protoPath: WEBHOOK_PROTO_FILES,
});
