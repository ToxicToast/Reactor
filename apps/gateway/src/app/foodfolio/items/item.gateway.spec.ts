import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { ItemGateway } from './item.gateway.js';

describe('ItemGateway', () => {
  const metadata = new Metadata();
  const client = {
    findItemByEan: jest.fn().mockReturnValue(of({ item: { id: 'i-1' } })),
    removeItemVariant: jest.fn().mockReturnValue(of({ item: { id: 'i-1' } })),
  };
  const gateway = new ItemGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('wraps the EAN for the scan', async () => {
    await lastValueFrom(gateway.findByEan('4006381333931'));

    expect(client.findItemByEan).toHaveBeenCalledWith(
      { ean: '4006381333931' },
      metadata,
    );
  });

  it('forwards item and variant for removal', async () => {
    await lastValueFrom(
      gateway.removeVariant({ item_id: 'i-1', variant_id: 'v-1' }),
    );

    expect(client.removeItemVariant).toHaveBeenCalledWith(
      { item_id: 'i-1', variant_id: 'v-1' },
      metadata,
    );
  });
});
