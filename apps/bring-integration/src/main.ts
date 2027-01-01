import 'reflect-metadata';
import { BRING_PACKAGE, BRING_PROTO_FILES } from '@toxictoast/contracts-proto';
import { bootstrapService } from '@toxictoast/shared-nest';
import { AppModule } from './app/app.module.js';

void bootstrapService(AppModule, {
  package: BRING_PACKAGE,
  protoPath: BRING_PROTO_FILES,
});
