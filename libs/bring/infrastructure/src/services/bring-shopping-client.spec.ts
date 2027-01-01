import type { GetItemsResponse } from 'bring-shopping';
import type { BringApiCalls } from '../types/index.js';
import { BringShoppingClient } from './bring-shopping-client.service.js';

const CONFIG = {
  email: 'test@example.org',
  password: 'secret',
  listUuid: 'list-1',
};

class FakeBringApi implements BringApiCalls {
  logins = 0;
  failNext = false;
  readonly saved: Array<Array<string>> = [];

  async login(): Promise<void> {
    this.logins += 1;
  }

  async getItems(listUuid: string): Promise<GetItemsResponse> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('token expired');
    }
    return {
      uuid: listUuid,
      status: 'SHARED',
      purchase: [{ name: 'Monster Energy', specification: '16 Dose' }],
      recently: [],
    };
  }

  async saveItem(
    listUuid: string,
    itemName: string,
    specification: string,
  ): Promise<string> {
    this.saved.push([listUuid, itemName, specification]);
    return '';
  }

  async removeItem(): Promise<string> {
    return '';
  }
}

describe('BringShoppingClient', () => {
  let api: FakeBringApi;
  let client: BringShoppingClient;

  beforeEach(() => {
    api = new FakeBringApi();
    client = new BringShoppingClient(CONFIG, api);
  });

  it('logs in once and reads the configured list', async () => {
    const items = await client.items();
    await client.save({ name: 'Zimt', specification: '1' });

    expect(items.purchase).toEqual([
      { name: 'Monster Energy', specification: '16 Dose' },
    ]);
    expect(api.saved).toEqual([['list-1', 'Zimt', '1']]);
    expect(api.logins).toBe(1);
  });

  it('logs in again and retries once when a call fails', async () => {
    await client.items();
    api.failNext = true;

    const items = await client.items();

    expect(items.purchase).toHaveLength(1);
    expect(api.logins).toBe(2);
  });
});
