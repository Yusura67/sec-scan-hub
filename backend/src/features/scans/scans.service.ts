import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RiskLevel, ScanStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { TargetsService } from '../targets/targets.service.js';
import { ZapClientService } from '../zap/zap-client.service.js';
import { CreateScanDto } from './dto/create-scan.dto.js';
import { ListFindingsQueryDto } from './dto/list-findings.query.js';
import { UpdateFindingStatusDto } from './dto/update-finding-status.dto.js';
import { ScansSyncService } from './scans-sync.service.js';

const MAX_CONCURRENT_SCANS = 2;

@Injectable()
export class ScansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly targetsService: TargetsService,
    private readonly zapClient: ZapClientService,
    private readonly scansSync: ScansSyncService,
  ) {}

  async startScan(dto: CreateScanDto) {
    const target = await this.targetsService.findOne(dto.targetId);
    if (!target.isActive) {
      throw new BadRequestException(
        'เป้าหมายนี้ถูกปิดใช้งานชั่วคราวใน Allowlist ไม่สามารถสั่งสแกนได้',
      );
    }

    const runningCount = await this.prisma.scan.count({
      where: { status: ScanStatus.RUNNING },
    });
    if (runningCount >= MAX_CONCURRENT_SCANS) {
      throw new ConflictException(
        `ขณะนี้มีการสแกนทำงานอยู่ครบ ${MAX_CONCURRENT_SCANS} งานแล้ว กรุณารอสักครู่แล้วลองใหม่`,
      );
    }

    const scan = await this.prisma.scan.create({
      data: {
        targetId: target.id,
        mode: dto.mode,
        status: ScanStatus.PENDING,
        progress: 0,
      },
    });

    try {
      const zapSpiderId = await this.zapClient.startSpider(target.baseUrl);
      return await this.prisma.scan.update({
        where: { id: scan.id },
        data: {
          status: ScanStatus.RUNNING,
          zapSpiderId,
          startedAt: new Date(),
        },
        include: { target: { select: { id: true, name: true, baseUrl: true } } },
      });
    } catch (error) {
      await this.prisma.scan.update({
        where: { id: scan.id },
        data: {
          status: ScanStatus.FAILED,
          errorMessage: 'ไม่สามารถเริ่มคำสั่งสแกนใน OWASP ZAP ได้',
          finishedAt: new Date(),
        },
      });
      throw error;
    }
  }

  async findAll(page = 1, limit = 20) {
    const safePage = Math.max(1, Math.floor(page));
    const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.scan.findMany({
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        include: {
          target: { select: { id: true, name: true, baseUrl: true } },
          _count: { select: { findings: true } },
        },
      }),
      this.prisma.scan.count(),
    ]);

    return { items, total, page: safePage, limit: safeLimit };
  }

  async findOne(id: string) {
    const scan = await this.prisma.scan.findUnique({
      where: { id },
      include: {
        target: { select: { id: true, name: true, baseUrl: true } },
      },
    });
    if (!scan) {
      throw new NotFoundException('ไม่พบประวัติการสแกนที่ระบุ');
    }

    const grouped = await this.prisma.finding.groupBy({
      by: ['risk'],
      where: { scanId: id },
      _count: { _all: true },
    });

    const summary: Record<RiskLevel, number> = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      INFO: 0,
    };
    for (const row of grouped) {
      summary[row.risk] = row._count._all;
    }

    return { ...scan, summary };
  }

  async syncStatus(id: string) {
    const scan = await this.prisma.scan.findUnique({
      where: { id },
      include: { target: true },
    });
    if (!scan) {
      throw new NotFoundException('ไม่พบประวัติการสแกนที่ระบุ');
    }

    await this.scansSync.syncScanWithZap(scan, scan.target.baseUrl);
    return this.findOne(id);
  }

  async listFindings(scanId: string, query: ListFindingsQueryDto) {
    const exists = await this.prisma.scan.findUnique({
      where: { id: scanId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('ไม่พบประวัติการสแกนที่ระบุ');
    }

    const skip = (query.page - 1) * query.limit;
    const where = {
      scanId,
      ...(query.risk ? { risk: query.risk } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.finding.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ risk: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.finding.count({ where }),
    ]);

    return { items, total, page: query.page, limit: query.limit };
  }

  async updateFindingStatus(
    scanId: string,
    findingId: string,
    dto: UpdateFindingStatusDto,
  ) {
    const finding = await this.prisma.finding.findFirst({
      where: { id: findingId, scanId },
      select: { id: true },
    });
    if (!finding) {
      throw new NotFoundException('ไม่พบรายการช่องโหว่ที่ระบุในการสแกนนี้');
    }

    return this.prisma.finding.update({
      where: { id: findingId },
      data: { status: dto.status },
    });
  }
}
