import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, Req, UseGuards, Delete } from "@nestjs/common";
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

    // place ABOVE @Get(":id")
  @Get("upvoted/mine")
  @UseGuards(JwtAuthGuard)
  myUpvotes(@Req() req: any) {
    return this.reports.myUpvotes(req.user.userId);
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

  @Post(":id/upvote")
  @UseGuards(JwtAuthGuard)
  upvote(@Param("id", ParseIntPipe) id: number, @Req() req: any) {
    return this.reports.upvote(id, req.user.userId);
  }

  @Delete(":id/upvote")
  @UseGuards(JwtAuthGuard)
  removeUpvote(@Param("id", ParseIntPipe) id: number, @Req() req: any) {
    return this.reports.removeUpvote(id, req.user.userId);
  }
}
