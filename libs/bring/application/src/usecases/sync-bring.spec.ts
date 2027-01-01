import {
  FakeBringClient,
  FakeShoppingNeedSource,
  InMemoryBringLinkStore,
} from '../testing/index.js';
import { SyncBringUseCase } from './sync-bring.usecase.js';

describe('SyncBringUseCase', () => {
  let source: FakeShoppingNeedSource;
  let bring: FakeBringClient;
  let links: InMemoryBringLinkStore;
  let sync: SyncBringUseCase;

  beforeEach(() => {
    source = new FakeShoppingNeedSource();
    bring = new FakeBringClient();
    links = new InMemoryBringLinkStore();
    sync = new SyncBringUseCase(source, bring, links);
    source.items = [
      { name: 'Monster Energy', quantity: 16, packaging: 'Dose' },
    ];
  });

  it('writes what Foodfolio needs to Bring! and remembers it', async () => {
    const result = await sync.execute();

    expect(result.value).toEqual({ saved: 1, removed: 0 });
    expect(bring.purchase.get('Monster Energy')).toBe('16 Dose');
    expect(links.items.get('Monster Energy')).toBe('16 Dose');
  });

  it('does not bring back an article checked off in Bring!', async () => {
    await sync.execute();
    bring.check('Monster Energy');

    const result = await sync.execute();

    expect(result.value).toEqual({ saved: 0, removed: 0 });
    expect(bring.purchase.has('Monster Energy')).toBe(false);
  });

  it('removes only its own articles once Foodfolio no longer needs them', async () => {
    bring.purchase.set('Brot', '');
    await sync.execute();
    source.items = [];

    const result = await sync.execute();

    expect(result.value).toEqual({ saved: 0, removed: 1 });
    expect([...bring.purchase.keys()]).toEqual(['Brot']);
    expect(links.items.size).toBe(0);
  });
});
