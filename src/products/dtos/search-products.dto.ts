import {
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class ProductFiltersDto {
  @IsInt()
  @IsOptional()
  id?: number;

  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  sku?: string;
}

export class SearchProductsDto {
  @IsNumber()
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @IsNumber()
  @IsOptional()
  @Min(1)
  limit?: number = 10;

  @IsString()
  @IsOptional()
  @IsIn(['id', 'nombre', 'precio', 'stock', 'sku'])
  sortBy?: 'id' | 'nombre' | 'precio' | 'stock' | 'sku' = 'id';

  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'ASC';

  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => ProductFiltersDto)
  filters?: ProductFiltersDto;
}
