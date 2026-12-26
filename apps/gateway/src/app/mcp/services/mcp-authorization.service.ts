import { HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { bearerTokenOf } from '../../auth/functions/index.js';
import type { KeycloakTokenVerifier } from '../../auth/services/index.js';
import { MCP_AUTH, MCP_AUTH_MESSAGES } from '../constants/index.js';
import { audienceListOf, wwwAuthenticateOf } from '../functions/index.js';
import type { McpConfig } from '../interfaces/index.js';

/** nur Tokens, die für den MCP-Endpunkt ausgestellt sind; sonst 401 mit dem Weg zur Anmeldung */
export class McpAuthorization {
  private readonly logger = new Logger(McpAuthorization.name);

  constructor(
    private readonly verifier: KeycloakTokenVerifier,
    private readonly config: McpConfig,
  ) {}

  async allows(request: Request, response: Response): Promise<boolean> {
    const token = bearerTokenOf(request.headers.authorization);
    if (token !== null && (await this.isForMcp(token))) {
      return true;
    }
    if (token === null) {
      this.logger.warn(MCP_AUTH_MESSAGES.NO_TOKEN);
    }

    response
      .status(HttpStatus.UNAUTHORIZED)
      .setHeader(MCP_AUTH.HEADER, wwwAuthenticateOf(this.config))
      .json({ error: MCP_AUTH.ERROR });
    return false;
  }

  private async isForMcp(token: string): Promise<boolean> {
    let audience: Array<string>;
    try {
      audience = audienceListOf((await this.verifier.verify(token)).aud);
    } catch {
      this.logger.warn(MCP_AUTH_MESSAGES.INVALID_TOKEN);
      return false;
    }
    if (audience.includes(this.config.resourceUrl)) {
      return true;
    }
    this.logger.warn(
      `${MCP_AUTH_MESSAGES.WRONG_AUDIENCE} ${audience.join(', ')}`,
    );
    return false;
  }
}
