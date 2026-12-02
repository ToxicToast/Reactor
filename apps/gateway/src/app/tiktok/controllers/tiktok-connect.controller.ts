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
import { TIKTOK_OAUTH_PLATFORM } from '../constants/index.js';
import { TikTokGateway } from '../tiktok.gateway.js';

@ApiExcludeController()
@Controller('admin/tiktok')
export class TikTokConnectController {
  private readonly options: OAuthConnectOptions;

  constructor(
    private readonly flow: OAuthConnectFlow,
    private readonly tiktok: TikTokGateway,
    @Inject(GATEWAY_TOKENS.TIKTOK_ADMIN_CONFIG)
    config: OAuthAdminConfig,
  ) {
    this.options = oauthConnectOptions(TIKTOK_OAUTH_PLATFORM, config);
  }

  @Get('connect')
  connect(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.flow.connect(
      request,
      response,
      this.options,
      (state, redirectUri) => {
        return this.tiktok.startAuthorization({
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
        return this.tiktok.completeAuthorization({
          code: authorizationCode,
          redirect_uri: redirectUri,
        });
      },
    );
    response.json({ account });
  }
}
