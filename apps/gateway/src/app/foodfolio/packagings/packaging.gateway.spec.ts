import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { PackagingGateway } from './packaging.gateway.js';

describe('PackagingGateway', () => {
  const metadata = new Metadata();
  const client = {
    createPackaging: jest
      .fn()
      .mockReturnValue(of({ packaging: { id: 'p-1' } })),
    deletePackaging: jest
      .fn()
      .mockReturnValue(of({ packaging: { id: 'p-1' } })),
  };
  const gateway = new PackagingGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('forwards the request with the actor metadata', async () => {
    await lastValueFrom(gateway.create({ title: 'Flasche' }));

    expect(client.createPackaging).toHaveBeenCalledWith(
      { title: 'Flasche' },
      metadata,
    );
  });

  it('wraps the id for delete', async () => {
    await lastValueFrom(gateway.delete('p-1'));

    expect(client.deletePackaging).toHaveBeenCalledWith(
      { id: 'p-1' },
      metadata,
    );
  });
});
