import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import { MCP_TOOL_NAMES } from '../constants/index.js';
import { productWithoutRaw, toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { FOODFOLIO_TOOL_INPUTS } from '../schemas/index.js';

export class OpenFoodFactsTools implements McpTools {
  constructor(private readonly products: OpenFoodFactsGateway) {}

  register(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.OPENFOODFACTS_NUTRITION,
      {
        title: 'Nutrition facts',
        description:
          'Nutrition facts of a product by barcode from Open Food Facts: energy in kcal, fat, saturated fat, carbohydrates, sugars, fiber, proteins and salt per 100 g and per serving, plus Nutri-Score, NOVA group, serving size and allergens.',
        inputSchema: FOODFOLIO_TOOL_INPUTS.EAN,
        annotations: { readOnlyHint: true, openWorldHint: true },
      },
      async ({ ean }) => {
        return toolResultOf(this.products.get(ean), ({ product }) => {
          return { product: productWithoutRaw(product) };
        });
      },
    );
  }
}
