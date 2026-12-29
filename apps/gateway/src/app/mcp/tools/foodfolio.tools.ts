import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { firstValueFrom } from 'rxjs';
import {
  EanParamDto,
  IdParamDto,
  TitleParentBodyDto,
} from '../../common/dtos/index.js';
import type { FoodfolioCategoryGateway } from '../../foodfolio/categories/foodfolio-category.gateway.js';
import type { CompanyGateway } from '../../foodfolio/companies/company.gateway.js';
import {
  CreateItemDto,
  ItemCategoryDto,
  ItemStockLimitsDto,
  ItemVariantBodyDto,
  ItemVariantParamDto,
} from '../../foodfolio/items/dtos/index.js';
import type { ItemGateway } from '../../foodfolio/items/item.gateway.js';
import {
  CreateLocationDto,
  LocationFreezerDto,
} from '../../foodfolio/locations/dtos/index.js';
import type { LocationGateway } from '../../foodfolio/locations/location.gateway.js';
import type { PackagingGateway } from '../../foodfolio/packagings/packaging.gateway.js';
import { ShoppingEntryBodyDto } from '../../foodfolio/shopping/dtos/index.js';
import type { ShoppingGateway } from '../../foodfolio/shopping/shopping.gateway.js';
import {
  ItemDetailLocationDto,
  PurchaseItemDetailsDto,
} from '../../foodfolio/stock/dtos/index.js';
import type { ItemDetailGateway } from '../../foodfolio/stock/item-detail.gateway.js';
import type { WarehouseGateway } from '../../foodfolio/warehouses/warehouse.gateway.js';
import { isGrpcNotFound } from '../../grpc/functions/index.js';
import type { OpenFoodFactsGateway } from '../../openfoodfacts/openfoodfacts.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_SOURCES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import {
  jsonContent,
  productWithoutRaw,
  registerChangeParentTool,
  registerDeleteRestoreTools,
  registerGetTool,
  registerListTool,
  registerRenameTool,
  registerTitledTools,
  toolNameOf,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

const {
  FOODFOLIO_WAREHOUSE,
  FOODFOLIO_COMPANY,
  FOODFOLIO_PACKAGING,
  FOODFOLIO_CATEGORY,
  FOODFOLIO_LOCATION,
  FOODFOLIO_ITEM,
  FOODFOLIO_VARIANT,
  FOODFOLIO_STOCK,
  FOODFOLIO_SHOPPING,
} = MCP_ENTITIES;

export class FoodfolioTools implements McpTools {
  constructor(
    private readonly warehouses: WarehouseGateway,
    private readonly companies: CompanyGateway,
    private readonly packagings: PackagingGateway,
    private readonly categories: FoodfolioCategoryGateway,
    private readonly locations: LocationGateway,
    private readonly items: ItemGateway,
    private readonly stock: ItemDetailGateway,
    private readonly shopping: ShoppingGateway,
    private readonly products: OpenFoodFactsGateway,
  ) {}

  register(server: McpServer): void {
    registerTitledTools(server, FOODFOLIO_WAREHOUSE, this.warehouses);
    registerTitledTools(server, FOODFOLIO_COMPANY, this.companies);
    registerTitledTools(server, FOODFOLIO_PACKAGING, this.packagings);
    this.registerCategories(server);
    this.registerLocations(server);
    this.registerItems(server);
    this.registerVariants(server);
    this.registerStock(server);
    this.registerShopping(server);
  }

  private registerCategories(server: McpServer): void {
    registerListTool(server, FOODFOLIO_CATEGORY, this.categories);
    registerGetTool(server, FOODFOLIO_CATEGORY, this.categories);
    server.registerTool(
      toolNameOf(FOODFOLIO_CATEGORY, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create a food category',
        description:
          'Creates a food category, optionally below a parent (parent_id). Titles are unique per parent.',
        inputSchema: TitleParentBodyDto.schema,
      },
      async (input) => {
        return toolResultOf(this.categories.create(input));
      },
    );
    registerRenameTool(server, FOODFOLIO_CATEGORY, this.categories);
    registerChangeParentTool(server, FOODFOLIO_CATEGORY, this.categories);
    registerDeleteRestoreTools(server, FOODFOLIO_CATEGORY, this.categories);
  }

  private registerLocations(server: McpServer): void {
    registerListTool(server, FOODFOLIO_LOCATION, this.locations);
    registerGetTool(server, FOODFOLIO_LOCATION, this.locations);
    server.registerTool(
      toolNameOf(FOODFOLIO_LOCATION, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create a storage location',
        description:
          'Creates a storage location, optionally below a parent (parent_id). Below a freezer it is a freezer too.',
        inputSchema: CreateLocationDto.schema,
      },
      async (input) => {
        return toolResultOf(this.locations.create(input));
      },
    );
    registerRenameTool(server, FOODFOLIO_LOCATION, this.locations);
    registerChangeParentTool(server, FOODFOLIO_LOCATION, this.locations);
    server.registerTool(
      toolNameOf(FOODFOLIO_LOCATION, MCP_TOOL_ACTIONS.SET_FREEZER),
      {
        title: 'Set freezer flag',
        description:
          'Marks a storage location as freezer or not; children follow, and a location below a freezer cannot be unset.',
        inputSchema: IdParamDto.schema.extend(LocationFreezerDto.schema.shape),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async (input) => {
        return toolResultOf(this.locations.setFreezer(input));
      },
    );
    registerDeleteRestoreTools(server, FOODFOLIO_LOCATION, this.locations);
  }

  private registerItems(server: McpServer): void {
    registerListTool(server, FOODFOLIO_ITEM, this.items);
    registerGetTool(server, FOODFOLIO_ITEM, this.items);
    server.registerTool(
      toolNameOf(FOODFOLIO_ITEM, MCP_TOOL_ACTIONS.FIND_BY_EAN),
      {
        title: 'Find by barcode',
        description:
          'Looks up a barcode (EAN-8, UPC-A or EAN-13). Returns the Foodfolio item with its variants if it is known, otherwise the Open Food Facts product as a suggestion for creating one.',
        inputSchema: EanParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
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
      toolNameOf(FOODFOLIO_ITEM, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create an item',
        description:
          'Creates an item like "Cola" in a food category with its stock limits: below min_sku it lands on the shopping list, max_sku is the refill target. Add sizes and barcodes as variants afterwards.',
        inputSchema: CreateItemDto.schema,
      },
      async (input) => {
        return toolResultOf(this.items.create(input));
      },
    );
    registerRenameTool(server, FOODFOLIO_ITEM, this.items);
    server.registerTool(
      toolNameOf(FOODFOLIO_ITEM, MCP_TOOL_ACTIONS.CHANGE_CATEGORY),
      {
        title: 'Change item category',
        description: 'Moves an item into another food category.',
        inputSchema: IdParamDto.schema.extend(ItemCategoryDto.schema.shape),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async (input) => {
        return toolResultOf(this.items.changeCategory(input));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_ITEM, MCP_TOOL_ACTIONS.SET_STOCK_LIMITS),
      {
        title: 'Set stock limits',
        description:
          'Sets min_sku and max_sku of an item (whole numbers, min not above max).',
        inputSchema: IdParamDto.schema.extend(ItemStockLimitsDto.schema.shape),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async (input) => {
        return toolResultOf(this.items.setStockLimits(input));
      },
    );
    registerDeleteRestoreTools(server, FOODFOLIO_ITEM, this.items);
  }

  private registerVariants(server: McpServer): void {
    server.registerTool(
      toolNameOf(FOODFOLIO_VARIANT, MCP_TOOL_ACTIONS.ADD),
      {
        title: 'Add a variant',
        description:
          'Adds a variant to an item (id = item id): title, amount and unit (piece, g, kg, ml, l), optional brand (company_id) and packaging (packaging_id), and its barcodes.',
        inputSchema: IdParamDto.schema.extend(ItemVariantBodyDto.schema.shape),
      },
      async ({ id, ...body }) => {
        return toolResultOf(this.items.addVariant({ item_id: id, ...body }));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_VARIANT, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Update a variant',
        description:
          'Replaces the data of a variant (id = item id, variant_id = variant id).',
        inputSchema: ItemVariantParamDto.schema.extend(
          ItemVariantBodyDto.schema.shape,
        ),
      },
      async ({ id, variant_id, ...body }) => {
        return toolResultOf(
          this.items.updateVariant({ item_id: id, variant_id, ...body }),
        );
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_VARIANT, MCP_TOOL_ACTIONS.REMOVE),
      {
        title: 'Remove a variant',
        description:
          'Removes a variant from its item (id = item id); it can be restored later.',
        inputSchema: ItemVariantParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id, variant_id }) => {
        return toolResultOf(
          this.items.removeVariant({ item_id: id, variant_id }),
        );
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_VARIANT, MCP_TOOL_ACTIONS.RESTORE),
      {
        title: 'Restore a variant',
        description: 'Restores a removed variant (id = item id).',
        inputSchema: ItemVariantParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id, variant_id }) => {
        return toolResultOf(
          this.items.restoreVariant({ item_id: id, variant_id }),
        );
      },
    );
  }

  private registerStock(server: McpServer): void {
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.OVERVIEW),
      {
        title: 'Stock overview',
        description:
          'Lists every item with its stock in packages (opened ones included), min_sku and max_sku in one call. Use it to check which ingredients of a recipe are at home; stock 0 means none.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.stock.overview());
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.LIST_FOR_ITEM),
      {
        title: 'Stock of an item',
        description:
          'Lists the packages of an item (id = item id) that are still in stock, unopened or opened, soonest expiry first.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.stock.listStock(id));
      },
    );
    registerGetTool(server, FOODFOLIO_STOCK, this.stock);
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.PURCHASE),
      {
        title: 'Record a purchase',
        description:
          'Records bought packages of one variant at one location. Each package becomes its own stock entry. Dates are ISO 8601 date-times, the price is per package in euro. Open shopping list entries for the item get checked off.',
        inputSchema: PurchaseItemDetailsDto.schema,
      },
      async (input) => {
        return toolResultOf(this.stock.purchase(input));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.OPEN),
      {
        title: 'Open a package',
        description: 'Marks one package in stock as opened.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.stock.open(id));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.CONSUME),
      {
        title: 'Consume a package',
        description:
          'Marks one package as used up; it leaves the stock and may put the item on the shopping list.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.stock.consume(id));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.DISCARD),
      {
        title: 'Discard a package',
        description:
          'Marks one package as thrown away, e.g. because it expired; it leaves the stock.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id }) => {
        return toolResultOf(this.stock.discard(id));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_STOCK, MCP_TOOL_ACTIONS.TRANSFER),
      {
        title: 'Move a package',
        description: 'Moves one package in stock to another storage location.',
        inputSchema: IdParamDto.schema.extend(
          ItemDetailLocationDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async (input) => {
        return toolResultOf(this.stock.transfer(input));
      },
    );
    registerDeleteRestoreTools(server, FOODFOLIO_STOCK, this.stock);
  }

  private registerShopping(server: McpServer): void {
    server.registerTool(
      toolNameOf(FOODFOLIO_SHOPPING, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Shopping list',
        description:
          'Shows the shopping list: suggestions for items below their minimum stock and the manual entries.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.shopping.list());
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_SHOPPING, MCP_TOOL_ACTIONS.ADD),
      {
        title: 'Add to shopping list',
        description:
          'Adds an entry to the shopping list, either for an item (item_id, preferred) or as free text (title), never both.',
        inputSchema: ShoppingEntryBodyDto.schema,
      },
      async (input) => {
        return toolResultOf(this.shopping.create(input));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_SHOPPING, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Update a shopping entry',
        description:
          'Changes title or item and the quantity of a manual shopping list entry.',
        inputSchema: IdParamDto.schema.extend(
          ShoppingEntryBodyDto.schema.shape,
        ),
      },
      async (input) => {
        return toolResultOf(this.shopping.update(input));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_SHOPPING, MCP_TOOL_ACTIONS.CHECK),
      {
        title: 'Check off a shopping entry',
        description: 'Checks off one manual entry of the shopping list.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.shopping.check(id));
      },
    );
    server.registerTool(
      toolNameOf(FOODFOLIO_SHOPPING, MCP_TOOL_ACTIONS.UNCHECK),
      {
        title: 'Uncheck a shopping entry',
        description: 'Puts a checked-off entry back on the shopping list.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.shopping.uncheck(id));
      },
    );
    registerDeleteRestoreTools(server, FOODFOLIO_SHOPPING, this.shopping);
  }
}
