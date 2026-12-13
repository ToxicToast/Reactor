import { Module } from '@nestjs/common';
import {
  CompanyGrpcController,
  PackagingGrpcController,
  WarehouseGrpcController,
} from '@toxictoast/foodfolio-api';
import {
  CreateCompanyUseCase,
  CreatePackagingUseCase,
  CreateWarehouseUseCase,
  DeleteCompanyUseCase,
  DeletePackagingUseCase,
  DeleteWarehouseUseCase,
  GetCompanyUseCase,
  GetPackagingUseCase,
  GetWarehouseUseCase,
  ListCompaniesUseCase,
  ListPackagingsUseCase,
  ListWarehousesUseCase,
  RestoreCompanyUseCase,
  RestorePackagingUseCase,
  RestoreWarehouseUseCase,
  UpdateCompanyUseCase,
  UpdatePackagingUseCase,
  UpdateWarehouseUseCase,
} from '@toxictoast/foodfolio-application';
import {
  CompanyFactory,
  PackagingFactory,
  WarehouseFactory,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmCompanyRepository,
  TypeOrmPackagingRepository,
  TypeOrmWarehouseRepository,
} from '@toxictoast/foodfolio-infrastructure';
import { DomainPersistence } from '@toxictoast/shared-application';
import { DATABASE_INJECT, provideClass, TOKENS } from '@toxictoast/shared-nest';
import { FOODFOLIO_TOKENS } from './constants/index.js';

const { WAREHOUSE_REPOSITORY, COMPANY_REPOSITORY, PACKAGING_REPOSITORY } =
  FOODFOLIO_TOKENS;
const { DOMAIN_CONTEXT } = TOKENS;

@Module({
  controllers: [
    WarehouseGrpcController,
    CompanyGrpcController,
    PackagingGrpcController,
  ],
  providers: [
    // ── Factories ───────────────────────────────
    provideClass(WarehouseFactory, [DOMAIN_CONTEXT]),
    provideClass(CompanyFactory, [DOMAIN_CONTEXT]),
    provideClass(PackagingFactory, [DOMAIN_CONTEXT]),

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
  ],
})
export class FoodfolioModule {}
