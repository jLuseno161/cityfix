import { IsInt, IsString, MaxLength, MinLength } from "class-validator";

export class CreateReportDto {
  @IsString() @MinLength(5) @MaxLength(120) title: string;
  @IsString() @MinLength(10) @MaxLength(2000) description: string;
  @IsString() @MinLength(2) @MaxLength(80) area: string;
  @IsInt() categoryId: number;
}