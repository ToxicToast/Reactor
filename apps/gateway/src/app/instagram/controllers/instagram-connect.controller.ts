import { Controller, Get, Inject, Query, Req, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { oauthConnectOptions } from '../../admin/functions/index.js';
import type {
  OAuthAdminConfig,
  OAuthConnectOptions,
} from '../../admin/interfaces/index.js';
import { OAuthConnectFlow } from '../../admin/services/index.js';
import { GATEWAY_TOKENS } from '../../constants/index.js';
import { INSTAGRAM_OAUTH_PLATFORM } from '../constants/index.js';
import { InstagramGateway } from '../instagram.gateway.js';

@ApiExcludeController()
@Controller('admin/instagram')
export class InstagramConnectController {
  private readonly options: OAuthConnectOptions;

  constructor(
    private readonly flow: OAuthConnectFlow,
    private readonly instagram: InstagramGateway,
    @Inject(GATEWAY_TOKENS.INSTAGRAM_ADMIN_CONFIG)
    config: OAuthAdminConfig,
  ) {
    this.options = oauthConnectOptions(INSTAGRAM_OAUTH_PLATFORM, config);
  }

  @Get('connect')
  connect(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.flow.connect(
      request,
      response,
      this.options,
      (state, redirectUri) => {
        return this.instagram.startAuthorization({
          state,
          redirect_uri: redirectUri,
        });
      },
    );
  }

  @Get('callback')
  async callback(
    @Query('code') code: unknown,
    @Query('state') state: unknown,
    @Query('error_description') errorDescription: unknown,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    const { account } = await this.flow.complete(
      { code, state, error_description: errorDescription },
      request,
      response,
      this.options,
      (authorizationCode, redirectUri) => {
        return this.instagram.completeAuthorization({
          code: authorizationCode,
          redirect_uri: redirectUri,
        });
      },
    );
    response.json({ account });
  }
}
