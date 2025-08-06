import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { PropertyType } from '../entities/property.entity';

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
