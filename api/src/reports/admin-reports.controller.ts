import { Body, Controller, Get, Param, ParseIntPipe, Patch, Query, UseGuards } from "@nestjs/common";
import { ReportsService } from "./reports.service.js";
import { QueryReportsDto } from "./dto/query-reports.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller("admin/reports")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
export class AdminReportsController {
  constructor(private reports: ReportsService) {}

  @Get()
  findAll(@Query() query: QueryReportsDto) {
    return this.reports.findAll(query);
  }

  @Patch(":id/status")
  updateStatus(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateStatusDto) {
    return this.reports.updateStatus(id, dto);
  }
}