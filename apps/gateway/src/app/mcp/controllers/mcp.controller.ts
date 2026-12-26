import { Controller, Delete, Get, Post, Req, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'express';
import { MCP_PATHS } from '../constants/index.js';
import { methodNotAllowed } from '../functions/index.js';
import { McpAuthorization, McpServerFactory } from '../services/index.js';

@ApiExcludeController()
@Controller(MCP_PATHS.ENDPOINT)
export class McpController {
  constructor(
    private readonly servers: McpServerFactory,
    private readonly authorization: McpAuthorization,
  ) {}

  /** zustandslos: je Anfrage ein Server und ein Transport, keine Sitzungen im Speicher */
  @Post()
  async handle(
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    if (!(await this.authorization.allows(request, response))) {
      return;
    }

    const server = this.servers.create();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    response.on('close', () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  }

  @Get()
  stream(@Res() response: Response): void {
    methodNotAllowed(response);
  }

  @Delete()
  end(@Res() response: Response): void {
    methodNotAllowed(response);
  }
}
