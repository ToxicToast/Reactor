import { Injectable, Logger } from '@nestjs/common';
import { SyncPublicMediaUseCase } from '@toxictoast/blog-application';

/**
 * Gleicht bei jedem Post-Event alle öffentlichen Bilder ab.
 * Das Event kennt nur die aktuellen Bilder; ein abgenommenes oder ersetztes Bild
 * findet erst der Vergleich mit public_media.
 */
@Injectable()
export class PostMediaHandler {
  private readonly logger = new Logger(PostMediaHandler.name);

  constructor(
    private readonly syncPublicMediaUseCase: SyncPublicMediaUseCase,
  ) {}

  async handle(): Promise<void> {
    const result = await this.syncPublicMediaUseCase.execute({});
    if (result.isFailure) {
      this.logger.warn(`Public media not synced: ${result.error.message}`);
    }
  }
}
