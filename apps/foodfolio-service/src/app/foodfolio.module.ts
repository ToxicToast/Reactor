import { Module } from '@nestjs/common';
import {
  CategoryGrpcController,
  CompanyGrpcController,
  LocationGrpcController,
  PackagingGrpcController,
  WarehouseGrpcController,
} from '@toxictoast/foodfolio-api';
import {
  CreateCategoryUseCase,
  CreateCompanyUseCase,
  CreateLocationUseCase,
  CreatePackagingUseCase,
  CreateWarehouseUseCase,
  DeleteCategoryUseCase,
  DeleteCompanyUseCase,
  DeleteLocationUseCase,
  DeletePackagingUseCase,
  DeleteWarehouseUseCase,
  GetCategoryUseCase,
  GetCompanyUseCase,
  GetLocationUseCase,
  GetPackagingUseCase,
  GetWarehouseUseCase,
  ListCategoriesUseCase,
  ListCompaniesUseCase,
  ListLocationsUseCase,
  ListPackagingsUseCase,
  ListWarehousesUseCase,
  ChangeCategoryParentUseCase,
  ChangeLocationParentUseCase,
  RestoreCategoryUseCase,
  RestoreCompanyUseCase,
  RestoreLocationUseCase,
  RestorePackagingUseCase,
  RestoreWarehouseUseCase,
  SetLocationFreezerUseCase,
  UpdateCategoryUseCase,
  UpdateCompanyUseCase,
  UpdateLocationUseCase,
  UpdatePackagingUseCase,
  UpdateWarehouseUseCase,
} from '@toxictoast/foodfolio-application';
import {
  CategoryFactory,
  CompanyFactory,
  LocationFactory,
  PackagingFactory,
  WarehouseFactory,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmCategoryRepository,
  TypeOrmCompanyRepository,
  TypeOrmLocationRepository,
  TypeOrmPackagingRepository,
  TypeOrmWarehouseRepository,
} from '@toxictoast/foodfolio-infrastructure';
import { DomainPersistence } from '@toxictoast/shared-application';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { FOODFOLIO_TOKENS } from './constants/index.js';

const {
  WAREHOUSE_REPOSITORY,
  COMPANY_REPOSITORY,
  PACKAGING_REPOSITORY,
  CATEGORY_REPOSITORY,
  LOCATION_REPOSITORY,
} = FOODFOLIO_TOKENS;
const { DOMAIN_CONTEXT } = TOKENS;

@Module({
  controllers: [
    WarehouseGrpcController,
    CompanyGrpcController,
    PackagingGrpcController,
    CategoryGrpcController,
    LocationGrpcController,
  ],
  providers: [
    // ── Factories ───────────────────────────────
    provideClass(WarehouseFactory, [DOMAIN_CONTEXT]),
    provideClass(CompanyFactory, [DOMAIN_CONTEXT]),
    provideClass(PackagingFactory, [DOMAIN_CONTEXT]),
    provideClass(CategoryFactory, [DOMAIN_CONTEXT]),
    provideClass(LocationFactory, [DOMAIN_CONTEXT]),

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
  ],
})
export class FoodfolioModule {}
