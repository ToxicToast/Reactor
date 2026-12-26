import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { map, type Observable } from 'rxjs';
import { EanParamDto } from '../../common/dtos/index.js';
import { OpenFoodFactsProductResponseDto } from '../dtos/index.js';
import { openfoodfactsProductResponseView } from '../functions/index.js';
import type { OpenFoodFactsProductResponseView } from '../interfaces/index.js';
import { OpenFoodFactsGateway } from '../openfoodfacts.gateway.js';

@ApiTags('Open Food Facts')
@ApiBearerAuth()
@Controller('api/v1/openfoodfacts/products')
export class OpenFoodFactsProductController {
  constructor(private readonly products: OpenFoodFactsGateway) {}

  @Get(':ean')
  @ApiOkResponse({ type: OpenFoodFactsProductResponseDto })
  get(
    @Param() { ean }: EanParamDto,
  ): Observable<OpenFoodFactsProductResponseView> {
    return this.products.get(ean).pipe(map(openfoodfactsProductResponseView));
  }

  @Post(':ean/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: OpenFoodFactsProductResponseDto })
  refresh(
    @Param() { ean }: EanParamDto,
  ): Observable<OpenFoodFactsProductResponseView> {
    return this.products
      .refresh(ean)
      .pipe(map(openfoodfactsProductResponseView));
  }
}
