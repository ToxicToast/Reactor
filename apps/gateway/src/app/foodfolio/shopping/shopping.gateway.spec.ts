import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { ShoppingGateway } from './shopping.gateway.js';

describe('ShoppingGateway', () => {
  const metadata = new Metadata();
  const client = {
    getShoppingList: jest
      .fn()
      .mockReturnValue(of({ suggestions: [], entries: [] })),
    checkShoppingEntry: jest.fn().mockReturnValue(of({ entry: { id: 'e-1' } })),
  };
  const gateway = new ShoppingGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('asks for the whole list with an empty request', async () => {
    await lastValueFrom(gateway.list());

    expect(client.getShoppingList).toHaveBeenCalledWith({}, metadata);
  });

  it('wraps the id to check an entry', async () => {
    await lastValueFrom(gateway.check('e-1'));

    expect(client.checkShoppingEntry).toHaveBeenCalledWith(
      { id: 'e-1' },
      metadata,
    );
  });
});
