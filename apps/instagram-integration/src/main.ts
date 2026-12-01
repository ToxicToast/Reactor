import 'reflect-metadata';
import {
  INSTAGRAM_PACKAGE,
  INSTAGRAM_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: INSTAGRAM_PACKAGE,
  protoPath: INSTAGRAM_PROTO_FILES,
});
