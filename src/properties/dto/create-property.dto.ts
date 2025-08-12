import { PropertyStatus, PropertyType } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class AddressDto {
  @IsString()
  street: string;

  @IsString()
  number: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  country: string;

  @IsString()
  CEP: string;
}

export class CreatePropertyDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(PropertyType)
  type: PropertyType;

  @IsNumber()
  price: number;

  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @IsEnum(PropertyStatus)
  @IsOptional()
  status?: PropertyStatus;
}
