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
import { YOUTUBE_OAUTH_PLATFORM } from '../constants/index.js';
import { YouTubeGateway } from '../youtube.gateway.js';

@ApiExcludeController()
@Controller('admin/youtube')
export class YouTubeConnectController {
  private readonly options: OAuthConnectOptions;

  constructor(
    private readonly flow: OAuthConnectFlow,
    private readonly youtube: YouTubeGateway,
    @Inject(GATEWAY_TOKENS.YOUTUBE_ADMIN_CONFIG)
    config: OAuthAdminConfig,
  ) {
    this.options = oauthConnectOptions(YOUTUBE_OAUTH_PLATFORM, config);
  }

  @Get('connect')
  connect(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.flow.connect(
      request,
      response,
      this.options,
      (state, redirectUri) => {
        return this.youtube.startAuthorization({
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
    const { channel } = await this.flow.complete(
      { code, state, error_description: errorDescription },
      request,
      response,
      this.options,
      (authorizationCode, redirectUri) => {
        return this.youtube.completeAuthorization({
          code: authorizationCode,
          redirect_uri: redirectUri,
        });
      },
    );
    response.json({ channel });
  }
}
