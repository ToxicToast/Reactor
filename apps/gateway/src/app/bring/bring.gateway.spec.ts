import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../grpc/services/index.js';
import { BringGateway } from './bring.gateway.js';

describe('BringGateway', () => {
  const metadata = new Metadata();
  const client = {
    syncBring: jest.fn().mockReturnValue(of({ saved: 1, removed: 0 })),
  };
  const gateway = new BringGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('starts a sync with the request metadata', async () => {
    expect(await lastValueFrom(gateway.sync())).toEqual({
      saved: 1,
      removed: 0,
    });
    expect(client.syncBring).toHaveBeenCalledWith({}, metadata);
  });
});
