import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { FoodfolioCategoryGateway } from './foodfolio-category.gateway.js';

describe('FoodfolioCategoryGateway', () => {
  const metadata = new Metadata();
  const client = {
    changeFoodfolioCategoryParent: jest
      .fn()
      .mockReturnValue(of({ category: { id: 'c-1' } })),
    deleteFoodfolioCategory: jest
      .fn()
      .mockReturnValue(of({ category: { id: 'c-1' } })),
  };
  const gateway = new FoodfolioCategoryGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('forwards the new parent with the actor metadata', async () => {
    await lastValueFrom(gateway.changeParent({ id: 'c-1', parent_id: 'c-0' }));

    expect(client.changeFoodfolioCategoryParent).toHaveBeenCalledWith(
      { id: 'c-1', parent_id: 'c-0' },
      metadata,
    );
  });

  it('wraps the id for delete', async () => {
    await lastValueFrom(gateway.delete('c-1'));

    expect(client.deleteFoodfolioCategory).toHaveBeenCalledWith(
      { id: 'c-1' },
      metadata,
    );
  });
});
