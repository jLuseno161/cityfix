import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateReportDto } from "./dto/create-report.dto.js";
import { QueryReportsDto } from "./dto/query-reports.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import { canTransition } from "./transitions.js";

const listInclude = {
  category: true,
  author: { select: { id: true, name: true } },
  _count: { select: { upvotes: true } },
} satisfies Prisma.ReportInclude;

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async findAll(q: QueryReportsDto) {
    const {
      categoryId,
      area,
      search,
      status,
      sort = "newest",
      page = 1,
      limit = 9,
    } = q;

    const where: Prisma.ReportWhereInput = {
      ...(categoryId && { categoryId }),
      ...(status && { status }),
      ...(area && { area: { contains: area, mode: "insensitive" } }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const orderBy: Prisma.ReportOrderByWithRelationInput[] =
      sort === "votes"
        ? [{ upvotes: { _count: "desc" } }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: listInclude,
      }),
      this.prisma.report.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { ...listInclude, updates: { orderBy: { createdAt: "asc" } } },
    });
    if (!report) throw new NotFoundException(`Report ${id} not found`);
    return report;
  }

  async create(dto: CreateReportDto, userId: number) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new BadRequestException("Unknown category");

    return this.prisma.report.create({
      data: {
        ...dto,
        authorId: userId,
        updates: { create: { status: "REPORTED", note: "Report submitted" } },
      },
      include: listInclude,
    });
  }

  async updateStatus(id: number, dto: UpdateStatusDto) {
    const report = await this.findOne(id);

    if (!canTransition(report.status, dto.status)) {
      throw new BadRequestException(
        `Cannot move a report from ${report.status} to ${dto.status}`,
      );
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.report.update({
        where: { id },
        data: {
          status: dto.status,
          resolvedAt: dto.status === "RESOLVED" ? new Date() : null,
        },
        include: listInclude,
      }),
      this.prisma.statusUpdate.create({
        data: { reportId: id, status: dto.status, note: dto.note },
      }),
    ]);

    return updated;
  }

  async upvote(reportId: number, userId: number) {
    await this.findOne(reportId); // 404 if the report doesn't exist
    try {
      await this.prisma.upvote.create({ data: { reportId, userId } });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      ) {
        throw new ConflictException("You already upvoted this report");
      }
      throw e;
    }
    return this.countUpvotes(reportId);
  }

  async removeUpvote(reportId: number, userId: number) {
    await this.prisma.upvote.deleteMany({ where: { reportId, userId } });
    return this.countUpvotes(reportId);
  }

  async myUpvotes(userId: number) {
    const rows = await this.prisma.upvote.findMany({
      where: { userId },
      select: { reportId: true },
    });
    return rows.map((r) => r.reportId);
  }

  private async countUpvotes(reportId: number) {
    return { upvotes: await this.prisma.upvote.count({ where: { reportId } }) };
  }
}
