import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  CreateCompanyResponse,
  DeleteCompanyResponse,
  GetCompanyResponse,
  ListCompaniesResponse,
  RestoreCompanyResponse,
  UpdateCompanyResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  TitleBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import { CompanyGateway } from '../company.gateway.js';
import { CompanyListResponseDto, CompanyResponseDto } from '../dtos/index.js';

@ApiTags('Foodfolio · Companies')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/companies')
export class CompanyController {
  constructor(private readonly companies: CompanyGateway) {}

  @Get()
  @ApiOkResponse({ type: CompanyListResponseDto })
  list(@Query() query: ListQueryDto): Observable<ListCompaniesResponse> {
    return this.companies.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: CompanyResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetCompanyResponse> {
    return this.companies.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: CompanyResponseDto })
  create(@Body() body: TitleBodyDto): Observable<CreateCompanyResponse> {
    return this.companies.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: CompanyResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdateCompanyResponse> {
    return this.companies.update({ id, ...body });
  }

  @Delete(':id')
  @ApiOkResponse({ type: CompanyResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteCompanyResponse> {
    return this.companies.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: CompanyResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestoreCompanyResponse> {
    return this.companies.restore(id);
  }
}
