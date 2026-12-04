import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { ReportStatus } from "@prisma/client";

export class UpdateStatusDto {
  @IsEnum(ReportStatus) status: ReportStatus;
  @IsOptional() @IsString() @MaxLength(300) note?: string;
}