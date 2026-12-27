import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type {
  GetOpenFoodFactsProductResponse,
  RefreshOpenFoodFactsProductResponse,
} from '@toxictoast/contracts-grpc';
import { EanParamDto } from '../../common/dtos/index.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import {
  productWithoutRaw,
  toolNameOf,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

const { OPENFOODFACTS_PRODUCT } = MCP_ENTITIES;

const withoutRaw = ({
  product,
}: GetOpenFoodFactsProductResponse | RefreshOpenFoodFactsProductResponse) => {
  return { product: productWithoutRaw(product) };
};

export class OpenFoodFactsTools implements McpTools {
  constructor(private readonly products: OpenFoodFactsGateway) {}

  register(server: McpServer): void {
    server.registerTool(
      toolNameOf(OPENFOODFACTS_PRODUCT, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Nutrition facts',
        description:
          'Product data by barcode from Open Food Facts, cached after the first lookup: name, brand, quantity, energy in kcal, fat, saturated fat, carbohydrates, sugars, fiber, proteins and salt per 100 g and per serving, Nutri-Score, NOVA group, serving size and allergens.',
        inputSchema: EanParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ_EXTERNAL,
      },
      async ({ ean }) => {
        return toolResultOf(this.products.get(ean), withoutRaw);
      },
    );

    server.registerTool(
      toolNameOf(OPENFOODFACTS_PRODUCT, MCP_TOOL_ACTIONS.REFRESH),
      {
        title: 'Refresh from Open Food Facts',
        description:
          'Fetches a product again from Open Food Facts, e.g. after its data was corrected there.',
        inputSchema: EanParamDto.schema,
        annotations: { ...MCP_ANNOTATIONS.IDEMPOTENT, openWorldHint: true },
      },
      async ({ ean }) => {
        return toolResultOf(this.products.refresh(ean), withoutRaw);
      },
    );
  }
}
