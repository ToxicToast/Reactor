import { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, of } from 'rxjs';
import type { RequestMetadata } from '../../grpc/services/index.js';
import { CompanyGateway } from './company.gateway.js';

describe('CompanyGateway', () => {
  const metadata = new Metadata();
  const client = {
    createCompany: jest.fn().mockReturnValue(of({ company: { id: 'c-1' } })),
    deleteCompany: jest.fn().mockReturnValue(of({ company: { id: 'c-1' } })),
  };
  const gateway = new CompanyGateway(
    { getService: () => client } as unknown as ClientGrpc,
    { current: () => metadata } as unknown as RequestMetadata,
  );

  it('forwards the request with the actor metadata', async () => {
    await lastValueFrom(gateway.create({ title: 'Milka' }));

    expect(client.createCompany).toHaveBeenCalledWith(
      { title: 'Milka' },
      metadata,
    );
  });

  it('wraps the id for delete', async () => {
    await lastValueFrom(gateway.delete('c-1'));

    expect(client.deleteCompany).toHaveBeenCalledWith({ id: 'c-1' }, metadata);
  });
});
