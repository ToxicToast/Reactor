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
  CreatePackagingResponse,
  DeletePackagingResponse,
  GetPackagingResponse,
  ListPackagingsResponse,
  RestorePackagingResponse,
  UpdatePackagingResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  TitleBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import {
  PackagingListResponseDto,
  PackagingResponseDto,
} from '../dtos/index.js';
import { PackagingGateway } from '../packaging.gateway.js';

@ApiTags('Foodfolio · Packagings')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/packagings')
export class PackagingController {
  constructor(private readonly packagings: PackagingGateway) {}

  @Get()
  @ApiOkResponse({ type: PackagingListResponseDto })
  list(@Query() query: ListQueryDto): Observable<ListPackagingsResponse> {
    return this.packagings.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: PackagingResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetPackagingResponse> {
    return this.packagings.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: PackagingResponseDto })
  create(@Body() body: TitleBodyDto): Observable<CreatePackagingResponse> {
    return this.packagings.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: PackagingResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdatePackagingResponse> {
    return this.packagings.update({ id, ...body });
  }

  @Delete(':id')
  @ApiOkResponse({ type: PackagingResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeletePackagingResponse> {
    return this.packagings.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: PackagingResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestorePackagingResponse> {
    return this.packagings.restore(id);
  }
}
