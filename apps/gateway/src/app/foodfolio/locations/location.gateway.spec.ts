import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { LocationGateway } from './location.gateway.js';

describe('LocationGateway', () => {
  const metadata = new Metadata();
  const client = {
    setLocationFreezer: jest
      .fn()
      .mockReturnValue(of({ location: { id: 'l-1' } })),
    deleteLocation: jest.fn().mockReturnValue(of({ location: { id: 'l-1' } })),
  };
  const gateway = new LocationGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('forwards the freezer with the actor metadata', async () => {
    await lastValueFrom(gateway.setFreezer({ id: 'l-1', freezer: true }));

    expect(client.setLocationFreezer).toHaveBeenCalledWith(
      { id: 'l-1', freezer: true },
      metadata,
    );
  });

  it('wraps the id for delete', async () => {
    await lastValueFrom(gateway.delete('l-1'));

    expect(client.deleteLocation).toHaveBeenCalledWith({ id: 'l-1' }, metadata);
  });
});
