import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { bearerTokenOf } from '../../auth/functions/index.js';
import type { KeycloakTokenVerifier } from '../../auth/services/index.js';
import { MCP_AUTH } from '../constants/index.js';
import { audienceListOf, wwwAuthenticateOf } from '../functions/index.js';
import type { McpConfig } from '../interfaces/index.js';

/** nur Tokens, die für den MCP-Endpunkt ausgestellt sind; sonst 401 mit dem Weg zur Anmeldung */
export class McpAuthorization {
  constructor(
    private readonly verifier: KeycloakTokenVerifier,
    private readonly config: McpConfig,
  ) {}

  async allows(request: Request, response: Response): Promise<boolean> {
    const token = bearerTokenOf(request.headers.authorization);
    if (token !== null && (await this.isForMcp(token))) {
      return true;
    }

    response
      .status(HttpStatus.UNAUTHORIZED)
      .setHeader(MCP_AUTH.HEADER, wwwAuthenticateOf(this.config))
      .json({ error: MCP_AUTH.ERROR });
    return false;
  }

  private async isForMcp(token: string): Promise<boolean> {
    try {
      const payload = await this.verifier.verify(token);
      return audienceListOf(payload.aud).includes(this.config.resourceUrl);
    } catch {
      return false;
    }
  }
}
