import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { WarehouseGateway } from './warehouse.gateway.js';

describe('WarehouseGateway', () => {
  const metadata = new Metadata();
  const client = {
    createWarehouse: jest
      .fn()
      .mockReturnValue(of({ warehouse: { id: 'w-1' } })),
    deleteWarehouse: jest
      .fn()
      .mockReturnValue(of({ warehouse: { id: 'w-1' } })),
  };
  const gateway = new WarehouseGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('forwards the request with the actor metadata', async () => {
    await lastValueFrom(gateway.create({ title: 'Aldi' }));

    expect(client.createWarehouse).toHaveBeenCalledWith(
      { title: 'Aldi' },
      metadata,
    );
  });

  it('wraps the id for delete', async () => {
    await lastValueFrom(gateway.delete('w-1'));

    expect(client.deleteWarehouse).toHaveBeenCalledWith(
      { id: 'w-1' },
      metadata,
    );
  });
});
