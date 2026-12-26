import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { ItemDetailGateway } from './item-detail.gateway.js';

describe('ItemDetailGateway', () => {
  const metadata = new Metadata();
  const client = {
    consumeItemDetail: jest
      .fn()
      .mockReturnValue(of({ item_detail: { id: 'd-1' } })),
    listItemStock: jest.fn().mockReturnValue(of({ item_details: [] })),
  };
  const gateway = new ItemDetailGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('wraps the id to consume', async () => {
    await lastValueFrom(gateway.consume('d-1'));

    expect(client.consumeItemDetail).toHaveBeenCalledWith(
      { id: 'd-1' },
      metadata,
    );
  });

  it('asks for the stock of an item', async () => {
    await lastValueFrom(gateway.listStock('i-1'));

    expect(client.listItemStock).toHaveBeenCalledWith(
      { item_id: 'i-1' },
      metadata,
    );
  });
});
