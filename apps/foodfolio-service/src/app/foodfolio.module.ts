import { Module } from '@nestjs/common';
import {
  CategoryGrpcController,
  CompanyGrpcController,
  ItemDetailGrpcController,
  ItemGrpcController,
  ItemPurchasedHandler,
  LocationGrpcController,
  PackagingGrpcController,
  ShoppingGrpcController,
  WarehouseGrpcController,
} from '@toxictoast/foodfolio-api';
import {
  AddItemVariantUseCase,
  ChangeCategoryParentUseCase,
  ChangeItemCategoryUseCase,
  ChangeLocationParentUseCase,
  CheckShoppingEntryUseCase,
  CompleteShoppingEntriesUseCase,
  ConsumeItemDetailUseCase,
  CreateCategoryUseCase,
  CreateCompanyUseCase,
  CreateItemUseCase,
  CreateLocationUseCase,
  CreatePackagingUseCase,
  CreateShoppingEntryUseCase,
  CreateWarehouseUseCase,
  DeleteCategoryUseCase,
  DeleteCompanyUseCase,
  DeleteItemDetailUseCase,
  DeleteItemUseCase,
  DeleteLocationUseCase,
  DeletePackagingUseCase,
  DeleteShoppingEntryUseCase,
  DeleteWarehouseUseCase,
  DiscardItemDetailUseCase,
  FindItemByEanUseCase,
  GetCategoryUseCase,
  GetCompanyUseCase,
  GetItemDetailUseCase,
  GetItemUseCase,
  GetLocationUseCase,
  GetPackagingUseCase,
  GetShoppingListUseCase,
  GetStockOverviewUseCase,
  GetWarehouseUseCase,
  ListCategoriesUseCase,
  ListCompaniesUseCase,
  ListItemStockUseCase,
  ListItemsUseCase,
  ListLocationsUseCase,
  ListPackagingsUseCase,
  ListWarehousesUseCase,
  OpenItemDetailUseCase,
  PurchaseItemDetailsUseCase,
  RemoveItemVariantUseCase,
  RestoreCategoryUseCase,
  RestoreCompanyUseCase,
  RestoreItemDetailUseCase,
  RestoreItemUseCase,
  RestoreItemVariantUseCase,
  RestoreLocationUseCase,
  RestorePackagingUseCase,
  RestoreShoppingEntryUseCase,
  RestoreWarehouseUseCase,
  SetItemStockLimitsUseCase,
  SetLocationFreezerUseCase,
  TransferItemDetailUseCase,
  UncheckShoppingEntryUseCase,
  UpdateCategoryUseCase,
  UpdateCompanyUseCase,
  UpdateItemUseCase,
  UpdateItemVariantUseCase,
  UpdateLocationUseCase,
  UpdatePackagingUseCase,
  UpdateShoppingEntryUseCase,
  UpdateWarehouseUseCase,
  WarnExpiringItemDetailsUseCase,
} from '@toxictoast/foodfolio-application';
import {
  CategoryFactory,
  CompanyFactory,
  ItemDetailFactory,
  ItemFactory,
  LocationFactory,
  PackagingFactory,
  ShoppingEntryFactory,
  WarehouseFactory,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmCategoryRepository,
  TypeOrmCompanyRepository,
  TypeOrmItemDetailRepository,
  TypeOrmItemRepository,
  TypeOrmLocationRepository,
  TypeOrmPackagingRepository,
  TypeOrmShoppingEntryRepository,
  TypeOrmWarehouseRepository,
} from '@toxictoast/foodfolio-infrastructure';
import { DomainPersistence } from '@toxictoast/shared-application';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { numberEnv } from '@toxictoast/shared-system';
import {
  FOODFOLIO_DEFAULTS,
  FOODFOLIO_ENV,
  FOODFOLIO_TOKENS,
} from './constants/index.js';

const {
  WAREHOUSE_REPOSITORY,
  COMPANY_REPOSITORY,
  PACKAGING_REPOSITORY,
  CATEGORY_REPOSITORY,
  LOCATION_REPOSITORY,
  ITEM_REPOSITORY,
  ITEM_DETAIL_REPOSITORY,
  SHOPPING_ENTRY_REPOSITORY,
  EXPIRY_WARNING_DAYS,
} = FOODFOLIO_TOKENS;
const { CLOCK, DOMAIN_CONTEXT } = TOKENS;

@Module({
  controllers: [
    WarehouseGrpcController,
    CompanyGrpcController,
    PackagingGrpcController,
    CategoryGrpcController,
    LocationGrpcController,
    ItemGrpcController,
    ItemDetailGrpcController,
    ShoppingGrpcController,
  ],
  providers: [
    // ── Configs ─────────────────────────────────
    {
      provide: EXPIRY_WARNING_DAYS,
      useFactory: () =>
        numberEnv(
          FOODFOLIO_ENV.EXPIRY_WARNING_DAYS,
          FOODFOLIO_DEFAULTS.EXPIRY_WARNING_DAYS,
        ),
    },

    // ── Factories ───────────────────────────────
    provideClass(WarehouseFactory, [DOMAIN_CONTEXT]),
    provideClass(CompanyFactory, [DOMAIN_CONTEXT]),
    provideClass(PackagingFactory, [DOMAIN_CONTEXT]),
    provideClass(CategoryFactory, [DOMAIN_CONTEXT]),
    provideClass(LocationFactory, [DOMAIN_CONTEXT]),
    provideClass(ItemFactory, [DOMAIN_CONTEXT]),
    provideClass(ItemDetailFactory, [DOMAIN_CONTEXT]),
    provideClass(ShoppingEntryFactory, [DOMAIN_CONTEXT]),

    // ── Repositories ────────────────────────────
    provideClass(
      TypeOrmWarehouseRepository,
      DATABASE_INJECT,
      WAREHOUSE_REPOSITORY,
    ),
    provideClass(TypeOrmCompanyRepository, DATABASE_INJECT, COMPANY_REPOSITORY),
    provideClass(
      TypeOrmPackagingRepository,
      DATABASE_INJECT,
      PACKAGING_REPOSITORY,
    ),
    provideClass(
      TypeOrmCategoryRepository,
      DATABASE_INJECT,
      CATEGORY_REPOSITORY,
    ),
    provideClass(
      TypeOrmLocationRepository,
      DATABASE_INJECT,
      LOCATION_REPOSITORY,
    ),
    provideClass(TypeOrmItemRepository, DATABASE_INJECT, ITEM_REPOSITORY),
    provideClass(
      TypeOrmItemDetailRepository,
      DATABASE_INJECT,
      ITEM_DETAIL_REPOSITORY,
    ),
    provideClass(
      TypeOrmShoppingEntryRepository,
      DATABASE_INJECT,
      SHOPPING_ENTRY_REPOSITORY,
    ),

    // ── Warehouse ───────────────────────────────
    provideClass(CreateWarehouseUseCase, [
      WarehouseFactory,
      WAREHOUSE_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateWarehouseUseCase, [
      WarehouseFactory,
      WAREHOUSE_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteWarehouseUseCase, [
      WarehouseFactory,
      WAREHOUSE_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreWarehouseUseCase, [
      WarehouseFactory,
      WAREHOUSE_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetWarehouseUseCase, [WAREHOUSE_REPOSITORY]),
    provideClass(ListWarehousesUseCase, [WAREHOUSE_REPOSITORY]),

    // ── Company ─────────────────────────────────
    provideClass(CreateCompanyUseCase, [
      CompanyFactory,
      COMPANY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateCompanyUseCase, [
      CompanyFactory,
      COMPANY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteCompanyUseCase, [
      CompanyFactory,
      COMPANY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreCompanyUseCase, [
      CompanyFactory,
      COMPANY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetCompanyUseCase, [COMPANY_REPOSITORY]),
    provideClass(ListCompaniesUseCase, [COMPANY_REPOSITORY]),

    // ── Packaging ───────────────────────────────
    provideClass(CreatePackagingUseCase, [
      PackagingFactory,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdatePackagingUseCase, [
      PackagingFactory,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeletePackagingUseCase, [
      PackagingFactory,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestorePackagingUseCase, [
      PackagingFactory,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetPackagingUseCase, [PACKAGING_REPOSITORY]),
    provideClass(ListPackagingsUseCase, [PACKAGING_REPOSITORY]),

    // ── Category ────────────────────────────────
    provideClass(CreateCategoryUseCase, [
      CategoryFactory,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateCategoryUseCase, [
      CategoryFactory,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(ChangeCategoryParentUseCase, [
      CategoryFactory,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteCategoryUseCase, [
      CategoryFactory,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreCategoryUseCase, [
      CategoryFactory,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetCategoryUseCase, [CATEGORY_REPOSITORY]),
    provideClass(ListCategoriesUseCase, [CATEGORY_REPOSITORY]),

    // ── Location ────────────────────────────────
    provideClass(CreateLocationUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateLocationUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(ChangeLocationParentUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(SetLocationFreezerUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteLocationUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreLocationUseCase, [
      LocationFactory,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetLocationUseCase, [LOCATION_REPOSITORY]),
    provideClass(ListLocationsUseCase, [LOCATION_REPOSITORY]),

    // ── Item ────────────────────────────────────
    provideClass(CreateItemUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateItemUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(ChangeItemCategoryUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      CATEGORY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(SetItemStockLimitsUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteItemUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreItemUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetItemUseCase, [ITEM_REPOSITORY]),
    provideClass(ListItemsUseCase, [ITEM_REPOSITORY]),
    provideClass(AddItemVariantUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      COMPANY_REPOSITORY,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateItemVariantUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      COMPANY_REPOSITORY,
      PACKAGING_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RemoveItemVariantUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreItemVariantUseCase, [
      ItemFactory,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(FindItemByEanUseCase, [ITEM_REPOSITORY]),

    // ── Stock ───────────────────────────────────
    provideClass(PurchaseItemDetailsUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      ITEM_REPOSITORY,
      LOCATION_REPOSITORY,
      WAREHOUSE_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(OpenItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(ConsumeItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DiscardItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(TransferItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      LOCATION_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreItemDetailUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetItemDetailUseCase, [ITEM_DETAIL_REPOSITORY]),
    provideClass(ListItemStockUseCase, [ITEM_DETAIL_REPOSITORY]),
    provideClass(WarnExpiringItemDetailsUseCase, [
      ItemDetailFactory,
      ITEM_DETAIL_REPOSITORY,
      DomainPersistence,
      CLOCK,
      EXPIRY_WARNING_DAYS,
    ]),
    provideClass(GetStockOverviewUseCase, [
      ITEM_REPOSITORY,
      ITEM_DETAIL_REPOSITORY,
    ]),

    // ── Shopping ────────────────────────────────
    provideClass(CreateShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UpdateShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      ITEM_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(CheckShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(UncheckShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(DeleteShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(RestoreShoppingEntryUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      DomainPersistence,
    ]),
    provideClass(GetShoppingListUseCase, [
      ITEM_REPOSITORY,
      ITEM_DETAIL_REPOSITORY,
      SHOPPING_ENTRY_REPOSITORY,
    ]),
    provideClass(CompleteShoppingEntriesUseCase, [
      ShoppingEntryFactory,
      SHOPPING_ENTRY_REPOSITORY,
      DomainPersistence,
    ]),

    // ── Consumers ───────────────────────────────
    ItemPurchasedHandler,
  ],
  exports: [ItemPurchasedHandler],
})
export class FoodfolioModule {}
