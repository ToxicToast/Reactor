import { Controller } from '@nestjs/common';
import { SyncBringUseCase } from '@toxictoast/bring-application';
import {
  BringPermission,
  BringServiceControllerMethods,
  type BringServiceController,
  type SyncBringResponse,
} from '@toxictoast/contracts-grpc';
import { requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';

@Controller()
@BringServiceControllerMethods()
export class BringGrpcController implements BringServiceController {
  constructor(
    private readonly syncBringUseCase: SyncBringUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async syncBring(): Promise<SyncBringResponse> {
    requirePermission(this.actors.current(), BringPermission.LIST_WRITE);
    const output = unwrap(await this.syncBringUseCase.execute());
    return { saved: output.saved, removed: output.removed };
  }
}
