import type {
  AggregateEditor,
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type { Id, Result } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledDomain,
  TitledFactory,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';
import type { UpdateTitledInput } from '../../data/index.js';
import { createTitledEditor, ensureTitleFree } from '../../functions/index.js';

export class UpdateTitledUseCase<TId extends Id<string>> implements UseCase<
  UpdateTitledInput<TId>,
  TitledAnemic<TId>
> {
  private readonly editor: AggregateEditor<
    TitledAnemic<TId>,
    TitledDomain<TId>
  >;

  constructor(
    private readonly factory: TitledFactory<TId>,
    private readonly repository: TitledRepository<TId>,
    persistence: DomainPersistence,
  ) {
    this.editor = createTitledEditor(factory, repository, persistence);
  }

  execute(input: UpdateTitledInput<TId>): Promise<Result<TitledAnemic<TId>>> {
    return this.editor.change(input.id, async (domain) => {
      const renamed = domain.rename(input.title);
      if (renamed.isFailure) {
        return renamed;
      }
      return ensureTitleFree(
        this.repository,
        this.factory.label,
        domain.toAnemic().title,
        input.id,
      );
    });
  }
}
