import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { firstValueFrom } from 'rxjs';
import type { ItemGateway } from '../../foodfolio/items/item.gateway.js';
import type { LocationGateway } from '../../foodfolio/locations/location.gateway.js';
import type { ShoppingGateway } from '../../foodfolio/shopping/shopping.gateway.js';
import type { ItemDetailGateway } from '../../foodfolio/stock/item-detail.gateway.js';
import { isGrpcNotFound } from '../../grpc/functions/index.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import { MCP_SOURCES, MCP_TOOL_NAMES } from '../constants/index.js';
import {
  jsonContent,
  productWithoutRaw,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { FOODFOLIO_TOOL_INPUTS } from '../schemas/index.js';

export class FoodfolioTools implements McpTools {
  constructor(
    private readonly items: ItemGateway,
    private readonly stock: ItemDetailGateway,
    private readonly shopping: ShoppingGateway,
    private readonly locations: LocationGateway,
    private readonly products: OpenFoodFactsGateway,
  ) {}

  register(server: McpServer): void {
    this.registerLookups(server);
    this.registerStock(server);
    this.registerShopping(server);
  }

  private registerLookups(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_FIND_BY_EAN,
      {
        title: 'Find by barcode',
        description:
          'Looks up a barcode. Returns the Foodfolio item with its variants if it is known, otherwise the Open Food Facts product as a suggestion for creating one.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.EAN,
        annotations: { readOnlyHint: true },
      },
      async ({ ean }) => {
        try {
          const { item } = await firstValueFrom(this.items.findByEan(ean));
          return jsonContent({ source: MCP_SOURCES.FOODFOLIO, item });
        } catch (error) {
          if (!isGrpcNotFound(error)) {
            throw error;
          }
        }
        return toolResultOf(this.products.get(ean), ({ product }) => {
          return {
            source: MCP_SOURCES.OPENFOODFACTS,
            product: productWithoutRaw(product),
          };
        });
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_LIST_ITEMS,
      {
        title: 'List items',
        description:
          'Lists Foodfolio items with their variants, stock limits and barcodes. Use it to find item and variant ids.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.PAGING,
        annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) => {
        return toolResultOf(
          this.items.list({ limit, offset, with_deleted: false }),
        );
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_LIST_LOCATIONS,
      {
        title: 'List locations',
        description:
          'Lists the storage locations as a tree (parent_id) with their freezer flag. Use it to find location ids.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.PAGING,
        annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) => {
        return toolResultOf(
          this.locations.list({ limit, offset, with_deleted: false }),
        );
      },
    );
  }

  private registerStock(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_STOCK,
      {
        title: 'Stock of an item',
        description:
          'Lists the packages of an item that are still in stock (unopened or opened), soonest expiry first.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.ITEM,
        annotations: { readOnlyHint: true },
      },
      async ({ item_id }) => {
        return toolResultOf(this.stock.listStock(item_id));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_PURCHASE,
      {
        title: 'Record a purchase',
        description:
          'Records bought packages of one variant at one location. Each package becomes its own stock entry. Open shopping list entries for the item get checked off.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.PURCHASE,
      },
      async (input) => {
        return toolResultOf(this.stock.purchase(input));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_OPEN,
      {
        title: 'Open a package',
        description: 'Marks one package in stock as opened.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.ITEM_DETAIL,
        annotations: { idempotentHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.stock.open(id));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_CONSUME,
      {
        title: 'Consume a package',
        description:
          'Marks one package as used up; it leaves the stock and may put the item on the shopping list.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.ITEM_DETAIL,
        annotations: { idempotentHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.stock.consume(id));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_DISCARD,
      {
        title: 'Discard a package',
        description:
          'Marks one package as thrown away, e.g. because it expired; it leaves the stock.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.ITEM_DETAIL,
        annotations: { destructiveHint: true, idempotentHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.stock.discard(id));
      },
    );
  }

  private registerShopping(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_SHOPPING_LIST,
      {
        title: 'Shopping list',
        description:
          'Shows the shopping list: suggestions for items below their minimum stock and the manual entries.',
        annotations: { readOnlyHint: true },
      },
      async () => {
        return toolResultOf(this.shopping.list());
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_ADD_TO_SHOPPING_LIST,
      {
        title: 'Add to shopping list',
        description:
          'Adds an entry to the shopping list, either for an item (item_id) or as free text (title), never both.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.SHOPPING_ENTRY,
      },
      async ({ title, item_id, quantity }) => {
        return toolResultOf(this.shopping.create({ title, item_id, quantity }));
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.FOODFOLIO_CHECK_SHOPPING_ENTRY,
      {
        title: 'Check off shopping entry',
        description: 'Checks off one manual entry of the shopping list.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.SHOPPING_ENTRY_ID,
        annotations: { idempotentHint: true },
      },
      async ({ id }) => {
        return toolResultOf(this.shopping.check(id));
      },
    );
  }
}
