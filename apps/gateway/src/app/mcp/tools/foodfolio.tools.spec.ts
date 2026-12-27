import { status } from '@grpc/grpc-js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { of, throwError } from 'rxjs';
import type { FoodfolioCategoryGateway } from '../../foodfolio/categories/foodfolio-category.gateway.js';
import type { CompanyGateway } from '../../foodfolio/companies/company.gateway.js';
import type { ItemGateway } from '../../foodfolio/items/item.gateway.js';
import type { LocationGateway } from '../../foodfolio/locations/location.gateway.js';
import type { PackagingGateway } from '../../foodfolio/packagings/packaging.gateway.js';
import type { ShoppingGateway } from '../../foodfolio/shopping/shopping.gateway.js';
import type { ItemDetailGateway } from '../../foodfolio/stock/item-detail.gateway.js';
import type { WarehouseGateway } from '../../foodfolio/warehouses/warehouse.gateway.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import { MCP_ENTITIES, MCP_TOOL_ACTIONS } from '../constants/index.js';
import { toolNameOf } from '../functions/index.js';
import { FoodfolioTools } from './foodfolio.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

const ITEM_ID = '0192f3a0-0000-7000-8000-000000000f01';

const grpcError = (code: number, details: string): Error => {
  return Object.assign(new Error(details), { code, details });
};

const textOf = (result: CallToolResult): string => {
  const [first] = result.content;
  return first.type === 'text' ? first.text : '';
};

describe('FoodfolioTools', () => {
  const handlers = new Map<string, Handler>();
  const server = {
    registerTool: (name: string, _config: unknown, handler: Handler) => {
      handlers.set(name, handler);
    },
  } as unknown as McpServer;

  const warehouses = { create: jest.fn() };
  const items = { findByEan: jest.fn(), addVariant: jest.fn() };
  const stock = { consume: jest.fn() };
  const products = { get: jest.fn() };

  new FoodfolioTools(
    warehouses as unknown as WarehouseGateway,
    {} as CompanyGateway,
    {} as PackagingGateway,
    {} as FoodfolioCategoryGateway,
    {} as LocationGateway,
    items as unknown as ItemGateway,
    stock as unknown as ItemDetailGateway,
    {} as ShoppingGateway,
    products as unknown as OpenFoodFactsGateway,
  ).register(server);

  const call = (name: string, input: Record<string, unknown>) => {
    return (handlers.get(name) as Handler)(input);
  };

  it('registers every foodfolio endpoint as a tool', () => {
    expect(handlers.size).toBe(62);
  });

  it('creates a shop through the titled tools', async () => {
    warehouses.create.mockReturnValue(of({ warehouse: { title: 'Rewe' } }));

    await call(
      toolNameOf(MCP_ENTITIES.FOODFOLIO_WAREHOUSE, MCP_TOOL_ACTIONS.CREATE),
      { title: 'Rewe' },
    );

    expect(warehouses.create).toHaveBeenCalledWith({ title: 'Rewe' });
  });

  it('adds a variant to the item given as id', async () => {
    items.addVariant.mockReturnValue(of({ item: { id: ITEM_ID } }));

    await call(
      toolNameOf(MCP_ENTITIES.FOODFOLIO_VARIANT, MCP_TOOL_ACTIONS.ADD),
      {
        id: ITEM_ID,
        title: 'Ultra White 500 ml',
      },
    );

    expect(items.addVariant).toHaveBeenCalledWith({
      item_id: ITEM_ID,
      title: 'Ultra White 500 ml',
    });
  });

  it('falls back to open food facts without the raw data', async () => {
    items.findByEan.mockReturnValue(
      throwError(() => grpcError(status.NOT_FOUND, 'Item not found')),
    );
    products.get.mockReturnValue(
      of({ product: { ean: '5060337500401', name: 'Monster', raw: '{}' } }),
    );

    const result = await call(
      toolNameOf(MCP_ENTITIES.FOODFOLIO_ITEM, MCP_TOOL_ACTIONS.FIND_BY_EAN),
      { ean: '5060337500401' },
    );

    expect(JSON.parse(textOf(result))).toEqual({
      source: 'openfoodfacts',
      product: { ean: '5060337500401', name: 'Monster' },
    });
  });

  it('turns a service error into a tool error', async () => {
    stock.consume.mockReturnValue(
      throwError(() =>
        grpcError(status.PERMISSION_DENIED, 'missing permission'),
      ),
    );

    const result = await call(
      toolNameOf(MCP_ENTITIES.FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.CONSUME),
      { id: 'd-1' },
    );

    expect(result.isError).toBe(true);
    expect(textOf(result)).toBe('missing permission');
  });
});
