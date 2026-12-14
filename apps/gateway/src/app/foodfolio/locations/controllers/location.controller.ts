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
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ChangeLocationParentResponse,
  CreateLocationResponse,
  DeleteLocationResponse,
  GetLocationResponse,
  ListLocationsResponse,
  RestoreLocationResponse,
  SetLocationFreezerResponse,
  UpdateLocationResponse,
} from '@toxictoast/contracts-grpc';
import type { Observable } from 'rxjs';
import {
  IdParamDto,
  ListQueryDto,
  ParentBodyDto,
  TitleBodyDto,
  WithDeletedQueryDto,
} from '../../../common/dtos/index.js';
import {
  CreateLocationDto,
  LocationFreezerDto,
  LocationListResponseDto,
  LocationResponseDto,
} from '../dtos/index.js';
import { LocationGateway } from '../location.gateway.js';

@ApiTags('Foodfolio · Locations')
@ApiBearerAuth()
@Controller('api/v1/foodfolio/locations')
export class LocationController {
  constructor(private readonly locations: LocationGateway) {}

  @Get()
  @ApiOkResponse({ type: LocationListResponseDto })
  list(@Query() query: ListQueryDto): Observable<ListLocationsResponse> {
    return this.locations.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: LocationResponseDto })
  get(
    @Param() { id }: IdParamDto,
    @Query() { with_deleted }: WithDeletedQueryDto,
  ): Observable<GetLocationResponse> {
    return this.locations.get({ id, with_deleted });
  }

  @Post()
  @ApiCreatedResponse({ type: LocationResponseDto })
  create(@Body() body: CreateLocationDto): Observable<CreateLocationResponse> {
    return this.locations.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: LocationResponseDto })
  update(
    @Param() { id }: IdParamDto,
    @Body() body: TitleBodyDto,
  ): Observable<UpdateLocationResponse> {
    return this.locations.update({ id, ...body });
  }

  @Put(':id/parent')
  @ApiOkResponse({ type: LocationResponseDto })
  changeParent(
    @Param() { id }: IdParamDto,
    @Body() { parent_id }: ParentBodyDto,
  ): Observable<ChangeLocationParentResponse> {
    return this.locations.changeParent({
      id,
      parent_id: parent_id ?? undefined,
    });
  }

  @Put(':id/freezer')
  @ApiOkResponse({ type: LocationResponseDto })
  setFreezer(
    @Param() { id }: IdParamDto,
    @Body() { freezer }: LocationFreezerDto,
  ): Observable<SetLocationFreezerResponse> {
    return this.locations.setFreezer({ id, freezer });
  }

  @Delete(':id')
  @ApiOkResponse({ type: LocationResponseDto })
  delete(@Param() { id }: IdParamDto): Observable<DeleteLocationResponse> {
    return this.locations.delete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: LocationResponseDto })
  restore(@Param() { id }: IdParamDto): Observable<RestoreLocationResponse> {
    return this.locations.restore(id);
  }
}
