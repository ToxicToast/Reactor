import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  LocationFactory,
  type LocationAnemic,
  type LocationId,
} from '@toxictoast/foodfolio-domain';
import { InMemoryLocationRepository } from '../../testing/index.js';
import { CreateLocationUseCase } from './create-location.usecase.js';
import { ChangeLocationParentUseCase } from './change-location-parent.usecase.js';
import { SetLocationFreezerUseCase } from './set-location-freezer.usecase.js';

describe('location use cases', () => {
  let create: CreateLocationUseCase;
  let move: ChangeLocationParentUseCase;
  let setFreezer: SetLocationFreezerUseCase;

  beforeEach(() => {
    const repository = new InMemoryLocationRepository();
    const factory = new LocationFactory(
      createUuidTestContext(new Date('2026-12-13T12:00:00Z')),
    );
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    create = new CreateLocationUseCase(factory, repository, persistence);
    move = new ChangeLocationParentUseCase(factory, repository, persistence);
    setFreezer = new SetLocationFreezerUseCase(
      factory,
      repository,
      persistence,
    );
  });

  const createLocation = async (
    title: string,
    freezer: boolean,
    parentId: LocationId | null = null,
  ): Promise<LocationAnemic> => {
    return (await create.execute({ title, parent_id: parentId, freezer }))
      .value;
  };

  it('creates children of a freezer frozen', async () => {
    const truhe = await createLocation('Gefriertruhe', true);

    const drawer = await createLocation('Schublade 1', false, truhe.id);

    expect(drawer.freezer).toBe(true);
  });

  it('freezes a location moved into a freezer', async () => {
    const truhe = await createLocation('Gefriertruhe', true);
    const shelf = await createLocation('Regal', false);

    const moved = await move.execute({ id: shelf.id, parent_id: truhe.id });

    expect(moved.value).toEqual(
      expect.objectContaining({ parent_id: truhe.id, freezer: true }),
    );
  });

  it('keeps children of a freezer frozen', async () => {
    const truhe = await createLocation('Gefriertruhe', true);
    const drawer = await createLocation('Schublade 1', false, truhe.id);

    const result = await setFreezer.execute({
      id: drawer.id,
      freezer: false,
    });

    expect(result.error.message).toBe(
      'Location lies inside a freezer and stays frozen',
    );
  });

  it('switches a root location freely', async () => {
    const keller = await createLocation('Keller', false);

    const result = await setFreezer.execute({ id: keller.id, freezer: true });

    expect(result.value.freezer).toBe(true);
  });
});
