import type { BringClient } from '@toxictoast/bring-application';
import type { BringArticle, BringListItems } from '@toxictoast/bring-domain';
import type { Nullable } from '@toxictoast/shared-types';
import { BringApi } from 'bring-shopping';
import { bringArticlesFromApi } from '../functions/index.js';
import type { BringConfig } from '../interfaces/index.js';
import type { BringApiCalls } from '../types/index.js';

/** meldet sich beim ersten Aufruf an; schlägt ein Aufruf fehl, einmal neu anmelden und wiederholen, weil das Token abläuft */
export class BringShoppingClient implements BringClient {
  private session: Nullable<Promise<void>> = null;

  constructor(
    private readonly config: BringConfig,
    private readonly api: BringApiCalls = new BringApi({
      mail: config.email,
      password: config.password,
    }),
  ) {}

  async items(): Promise<BringListItems> {
    const response = await this.call(() => {
      return this.api.getItems(this.config.listUuid);
    });
    return {
      purchase: bringArticlesFromApi(response.purchase),
      recently: bringArticlesFromApi(response.recently),
    };
  }

  async save(article: BringArticle): Promise<void> {
    await this.call(() => {
      return this.api.saveItem(
        this.config.listUuid,
        article.name,
        article.specification,
      );
    });
  }

  async remove(name: string): Promise<void> {
    await this.call(() => {
      return this.api.removeItem(this.config.listUuid, name);
    });
  }

  private async call<T>(work: () => Promise<T>): Promise<T> {
    await this.login();
    try {
      return await work();
    } catch {
      this.session = null;
      await this.login();
      return work();
    }
  }

  private login(): Promise<void> {
    if (!this.session) {
      this.session = this.api.login().catch((error: unknown) => {
        this.session = null;
        throw error;
      });
    }
    return this.session;
  }
}
