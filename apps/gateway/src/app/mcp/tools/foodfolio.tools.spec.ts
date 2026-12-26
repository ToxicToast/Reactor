import { status } from '@grpc/grpc-js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { of, throwError } from 'rxjs';
import type { ItemGateway } from '../../foodfolio/items/item.gateway.js';
import type { LocationGateway } from '../../foodfolio/locations/location.gateway.js';
import type { ShoppingGateway } from '../../foodfolio/shopping/shopping.gateway.js';
import type { ItemDetailGateway } from '../../foodfolio/stock/item-detail.gateway.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import { MCP_TOOL_NAMES } from '../constants/index.js';
import { FoodfolioTools } from './foodfolio.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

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

  const items = { findByEan: jest.fn() };
  const stock = { consume: jest.fn() };
  const products = { get: jest.fn() };

  new FoodfolioTools(
    items as unknown as ItemGateway,
    stock as unknown as ItemDetailGateway,
    {} as ShoppingGateway,
    {} as LocationGateway,
    products as unknown as OpenFoodFactsGateway,
  ).register(server);

  const call = (name: string, input: Record<string, unknown>) => {
    return (handlers.get(name) as Handler)(input);
  };

  it('answers a known barcode from foodfolio', async () => {
    items.findByEan.mockReturnValue(of({ item: { id: 'i-1', title: 'Cola' } }));

    const result = await call(MCP_TOOL_NAMES.FOODFOLIO_FIND_BY_EAN, {
      ean: '5449000131805',
    });

    expect(JSON.parse(textOf(result))).toEqual({
      source: 'foodfolio',
      item: { id: 'i-1', title: 'Cola' },
    });
    expect(products.get).not.toHaveBeenCalled();
  });

  it('falls back to open food facts without the raw data', async () => {
    items.findByEan.mockReturnValue(
      throwError(() => grpcError(status.NOT_FOUND, 'Item not found')),
    );
    products.get.mockReturnValue(
      of({ product: { ean: '5449000131805', name: 'Cola', raw: '{}' } }),
    );

    const result = await call(MCP_TOOL_NAMES.FOODFOLIO_FIND_BY_EAN, {
      ean: '5449000131805',
    });

    expect(JSON.parse(textOf(result))).toEqual({
      source: 'openfoodfacts',
      product: { ean: '5449000131805', name: 'Cola' },
    });
  });

  it('turns a service error into a tool error', async () => {
    stock.consume.mockReturnValue(
      throwError(() =>
        grpcError(status.PERMISSION_DENIED, 'missing permission'),
      ),
    );

    const result = await call(MCP_TOOL_NAMES.FOODFOLIO_CONSUME, { id: 'd-1' });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toBe('missing permission');
  });
});
