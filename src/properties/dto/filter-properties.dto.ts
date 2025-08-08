import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export enum PropertyType {
  SALE = 'SALE',
  RENT = 'RENT',
}
export class FilterPropertiesDto {
  @IsOptional()
  @IsEnum(PropertyType)
  type?: PropertyType;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @IsString()
  isActive?: 'true' | 'false';
}
