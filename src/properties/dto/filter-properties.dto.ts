import { PropertyStatus } from '@prisma/client';
import { Type } from 'class-transformer';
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
  @Type(()=> Number)
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @Type(()=> Number)
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @IsString()
  isActive?: 'true' | 'false';

  @IsOptional()
  @IsEnum(PropertyStatus)
  status?: PropertyStatus;
}
