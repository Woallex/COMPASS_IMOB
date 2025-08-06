import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProposalDto {
  @IsNotEmpty()
  //@IsUUID()
  @IsNumber()
  propertyId: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  @Type(() => Number)
  offeredValue: number;

  @IsOptional()
  @IsString()
  message?: string;
}