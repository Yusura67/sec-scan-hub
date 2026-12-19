import { Injectable, Logger } from '@nestjs/common';
import { Scan, ScanMode, ScanStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ZapClientService } from '../zap/zap-client.service.js';

const ALERTS_CHUNK_SIZE = 100;
const MAX_IMPORTED_ALERTS = 1000;

/**
 * Calculates overall progress (0–100) for a scan based on its mode and phase.
 */
export function calculateScanProgress(
  mode: ScanMode,
  spiderProgress: number,
  activeProgress: number | null,
): number {
  const clampedSpider = Math.min(100, Math.max(0, spiderProgress));
  if (mode === ScanMode.PASSIVE) {
    return clampedSpider;
  }
  const clampedActive = Math.min(100, Math.max(0, activeProgress ?? 0));
  if (clampedSpider < 100) {
    return Math.floor(clampedSpider * 0.3);
  }
  return Math.min(100, 30 + Math.floor(clampedActive * 0.7));
}

/**
 * Polls OWASP ZAP for scan progress and persists normalized Thai findings in chunks.
 */
@Injectable()
export class ScansSyncService {
  private readonly logger = new Logger(ScansSyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly zapClient: ZapClientService,
  ) {}

  async syncScanWithZap(
    scan: Scan,
    targetBaseUrl: string,
  ): Promise<Scan> {
    if (scan.status !== ScanStatus.RUNNING || !scan.zapSpiderId) {
      return scan;
    }

    const spiderProgress = await this.zapClient.getSpiderStatus(scan.zapSpiderId);

    if (scan.mode === ScanMode.PASSIVE) {
      if (spiderProgress < 100) {
        return this.prisma.scan.update({
          where: { id: scan.id },
          data: { progress: spiderProgress },
        });
      }
      return this.finalizeScan(scan.id, targetBaseUrl);
    }

    // ACTIVE mode: wait for spider, then launch & track active scan
    if (spiderProgress < 100) {
      return this.prisma.scan.update({
        where: { id: scan.id },
        data: { progress: calculateScanProgress(ScanMode.ACTIVE, spiderProgress, 0) },
      });
    }

    let zapScanId = scan.zapScanId;
    if (!zapScanId) {
      zapScanId = await this.zapClient.startActiveScan(targetBaseUrl);
      return this.prisma.scan.update({
        where: { id: scan.id },
        data: { zapScanId, progress: 30 },
      });
    }

    const activeProgress = await this.zapClient.getActiveScanStatus(zapScanId);
    if (activeProgress < 100) {
      return this.prisma.scan.update({
        where: { id: scan.id },
        data: {
          progress: calculateScanProgress(ScanMode.ACTIVE, 100, activeProgress),
        },
      });
    }

    return this.finalizeScan(scan.id, targetBaseUrl);
  }

  private async finalizeScan(scanId: string, targetBaseUrl: string): Promise<Scan> {
    let start = 0;
    let imported = 0;

    // Replace any previously synced findings for this scan idempotently
    await this.prisma.finding.deleteMany({ where: { scanId } });

    while (imported < MAX_IMPORTED_ALERTS) {
      const chunk = await this.zapClient.getAlerts(
        targetBaseUrl,
        start,
        ALERTS_CHUNK_SIZE,
      );
      if (chunk.length === 0) {
        break;
      }

      await this.prisma.finding.createMany({
        data: chunk.map((item) => ({
          scanId,
          pluginId: item.pluginId,
          risk: item.risk,
          confidence: item.confidence,
          title: item.title,
          titleTh: item.titleTh,
          url: item.url,
          method: item.method,
          param: item.param,
          evidence: item.evidence,
          descriptionTh: item.descriptionTh,
          solutionTh: item.solutionTh,
        })),
      });

      imported += chunk.length;
      if (chunk.length < ALERTS_CHUNK_SIZE) {
        break;
      }
      start += ALERTS_CHUNK_SIZE;
    }

    this.logger.log(`Scan ${scanId} completed with ${imported} findings`);

    return this.prisma.scan.update({
      where: { id: scanId },
      data: {
        status: ScanStatus.COMPLETED,
        progress: 100,
        finishedAt: new Date(),
      },
    });
  }
}
