import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../grpc/services/index.js';
import { OpenFoodFactsGateway } from './openfoodfacts.gateway.js';

describe('OpenFoodFactsGateway', () => {
  const metadata = new Metadata();
  const client = {
    getOpenFoodFactsProduct: jest.fn().mockReturnValue(of({})),
    refreshOpenFoodFactsProduct: jest.fn().mockReturnValue(of({})),
  };
  const gateway = new OpenFoodFactsGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('wraps the ean to get a product', async () => {
    await lastValueFrom(gateway.get('5449000131805'));

    expect(client.getOpenFoodFactsProduct).toHaveBeenCalledWith(
      { ean: '5449000131805' },
      metadata,
    );
  });

  it('wraps the ean to refresh a product', async () => {
    await lastValueFrom(gateway.refresh('5449000131805'));

    expect(client.refreshOpenFoodFactsProduct).toHaveBeenCalledWith(
      { ean: '5449000131805' },
      metadata,
    );
  });
});
