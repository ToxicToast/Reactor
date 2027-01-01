import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ActorContext } from '@toxictoast/shared-system';
import { actorViewOf } from '../../auth/functions/index.js';
import type { ActorView } from '../../auth/interfaces/index.js';
import { SessionResponseDto } from '../dtos/index.js';

/** wer die Anfrage stellt; anonymous heißt: ohne gültiges Token */
@ApiTags('Session')
@ApiBearerAuth()
@Controller('api/v1/session')
export class SessionController {
  constructor(private readonly actors: ActorContext) {}

  @Get()
  @ApiOkResponse({ type: SessionResponseDto })
  current(): ActorView {
    return actorViewOf(this.actors.current());
  }
}
