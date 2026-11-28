import 'reflect-metadata';
import {
  YOUTUBE_PACKAGE,
  YOUTUBE_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: YOUTUBE_PACKAGE,
  protoPath: YOUTUBE_PROTO_FILES,
});
