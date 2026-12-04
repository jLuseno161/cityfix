import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ReportsService } from "./reports.service.js";
import { CreateReportDto } from "./dto/create-report.dto.js";
import { QueryReportsDto } from "./dto/query-reports.dto.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";

@Controller("reports")
export class ReportsController {
  constructor(private reports: ReportsService) {}

  @Get()
  findAll(@Query() query: QueryReportsDto) {
    return this.reports.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.reports.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
    create(@Body() dto: CreateReportDto, @Req() req: any) {
    return this.reports.create(dto, req.user.userId);
  }
}