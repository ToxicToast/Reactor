import { randomUUID } from 'node:crypto';
import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CreateCompanyUseCase,
  DeleteCompanyUseCase,
  GetCompanyUseCase,
  ListCompaniesUseCase,
  RestoreCompanyUseCase,
  UpdateCompanyUseCase,
} from '@toxictoast/foodfolio-application';
import { InMemoryCompanyRepository } from '@toxictoast/foodfolio-application/testing';
import { CompanyFactory } from '@toxictoast/foodfolio-domain';
import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  anonymousTestActor,
  grpcCode,
  testActor,
  TestActorProvider,
} from '@toxictoast/shared-grpc/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { CompanyGrpcController } from './company-grpc.controller.js';

const NOW = new Date('2026-12-12T12:00:00Z');
const NOW_ISO = '2026-12-12T12:00:00.000Z';

describe('CompanyGrpcController', () => {
  let controller: CompanyGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.COMPANY_READ,
        FoodfolioPermission.COMPANY_WRITE,
        FoodfolioPermission.COMPANY_DELETE,
      ]),
    );

    const factory = new CompanyFactory(createUuidTestContext(NOW));
    const companies = new InMemoryCompanyRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    controller = new CompanyGrpcController(
      new CreateCompanyUseCase(factory, companies, persistence),
      new UpdateCompanyUseCase(factory, companies, persistence),
      new DeleteCompanyUseCase(factory, companies, persistence),
      new RestoreCompanyUseCase(factory, companies, persistence),
      new GetCompanyUseCase(companies),
      new ListCompaniesUseCase(companies),
      actors,
    );
  });

  it('creates a brand and maps it to proto', async () => {
    const { company } = await controller.createCompany({ title: 'Milka' });

    expect(company).toEqual({
      id: expect.any(String),
      title: 'Milka',
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
  });

  it('updates, deletes and restores a brand', async () => {
    const { company } = await controller.createCompany({ title: 'Milka' });
    const id = company?.id ?? '';

    const updated = await controller.updateCompany({ id, title: 'Ritter' });
    const deleted = await controller.deleteCompany({ id });
    const restored = await controller.restoreCompany({ id });

    expect(updated.company?.title).toBe('Ritter');
    expect(deleted.company?.deleted_at).toBe(NOW_ISO);
    expect(restored.company?.deleted_at).toBeUndefined();
  });

  it('gets deleted brands only with with_deleted', async () => {
    const { company } = await controller.createCompany({ title: 'Milka' });
    const id = company?.id ?? '';
    await controller.deleteCompany({ id });

    expect(
      await grpcCode(controller.getCompany({ id, with_deleted: false })),
    ).toBe(status.NOT_FOUND);
    expect(
      (await controller.getCompany({ id, with_deleted: true })).company?.id,
    ).toBe(id);
  });

  it('lists brands with paging', async () => {
    await controller.createCompany({ title: 'Milka' });
    await controller.createCompany({ title: 'Ritter' });

    const { companies } = await controller.listCompanies({
      limit: 1,
      offset: 1,
      with_deleted: false,
    });

    expect(companies).toHaveLength(1);
  });

  it('maps a missing brand to NOT_FOUND', async () => {
    const call = controller.getCompany({
      id: randomUUID(),
      with_deleted: false,
    });

    expect(await grpcCode(call)).toBe(status.NOT_FOUND);
  });

  it('maps an invalid id to INVALID_ARGUMENT', async () => {
    const call = controller.getCompany({ id: 'abc', with_deleted: false });

    expect(await grpcCode(call)).toBe(status.INVALID_ARGUMENT);
  });

  it('maps a validation error to INVALID_ARGUMENT', async () => {
    expect(await grpcCode(controller.createCompany({ title: '   ' }))).toBe(
      status.INVALID_ARGUMENT,
    );
  });

  it('maps a duplicate title to FAILED_PRECONDITION', async () => {
    await controller.createCompany({ title: 'Milka' });

    expect(await grpcCode(controller.createCompany({ title: 'milka' }))).toBe(
      status.FAILED_PRECONDITION,
    );
  });

  it('requires the read permission to get and list', async () => {
    actors.actor = testActor([FoodfolioPermission.COMPANY_WRITE]);

    expect(
      await grpcCode(controller.listCompanies({ with_deleted: false })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the write permission to create and update', async () => {
    actors.actor = testActor([FoodfolioPermission.COMPANY_READ]);

    expect(await grpcCode(controller.createCompany({ title: 'Milka' }))).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('requires the delete permission to delete and restore', async () => {
    const { company } = await controller.createCompany({ title: 'Milka' });
    actors.actor = testActor([FoodfolioPermission.COMPANY_WRITE]);

    expect(
      await grpcCode(controller.deleteCompany({ id: company?.id ?? '' })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('ignores with_deleted without the delete permission', async () => {
    const { company } = await controller.createCompany({ title: 'Milka' });
    await controller.createCompany({ title: 'Ritter' });
    await controller.deleteCompany({ id: company?.id ?? '' });
    actors.actor = testActor([FoodfolioPermission.COMPANY_READ]);

    const { companies } = await controller.listCompanies({
      with_deleted: true,
    });

    expect(companies.map((item) => item.title)).toEqual(['Ritter']);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(controller.listCompanies({ with_deleted: false })),
    ).toBe(status.UNAUTHENTICATED);
  });
});
