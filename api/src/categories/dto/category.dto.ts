import { IsString, MinLength, MaxLength } from 'class-validator';

export class CategoryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;
}