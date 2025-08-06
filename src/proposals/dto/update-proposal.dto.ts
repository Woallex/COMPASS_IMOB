import {
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateProposalDto {
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  @Type(() => Number)
  offeredValue?: number;

  @IsOptional()
  @IsString()
  message?: string;
}