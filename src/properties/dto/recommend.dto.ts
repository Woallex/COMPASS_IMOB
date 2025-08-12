import { IsString } from 'class-validator';

export class RecommendDto {
  @IsString()
  description: string;
}
