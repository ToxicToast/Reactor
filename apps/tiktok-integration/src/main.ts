import 'reflect-metadata';
import {
  TIKTOK_PACKAGE,
  TIKTOK_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: TIKTOK_PACKAGE,
  protoPath: TIKTOK_PROTO_FILES,
});
