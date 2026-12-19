import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { normalizeZapAlert } from './zap-thai-mapper.util.js';
import type {
  NormalizedZapFinding,
  ZapHealthResult,
  ZapRawAlert,
} from './zap.types.js';

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_ALERTS_PAGE_SIZE = 200;

/**
 * Lightweight HTTP client for the self-hosted OWASP ZAP daemon REST API.
 */
@Injectable()
export class ZapClientService {
  private readonly logger = new Logger(ZapClientService.name);

  private get baseUrl(): string {
    return (process.env.ZAP_BASE_URL ?? 'http://localhost:8080').replace(
      /\/+$/,
      '',
    );
  }

  private get apiKey(): string {
    return process.env.ZAP_API_KEY ?? '';
  }

  async checkHealth(): Promise<ZapHealthResult> {
    const data = await this.request<{ version: string }>(
      '/JSON/core/view/version/',
    );
    return { status: 'ok', version: data.version };
  }

  async startSpider(targetUrl: string): Promise<string> {
    const data = await this.request<{ scan: string }>(
      '/JSON/spider/action/scan/',
      { url: targetUrl, recurse: 'true' },
    );
    return data.scan;
  }

  async getSpiderStatus(scanId: string): Promise<number> {
    const data = await this.request<{ status: string }>(
      '/JSON/spider/view/status/',
      { scanId },
    );
    return this.parseProgress(data.status);
  }

  async startActiveScan(targetUrl: string): Promise<string> {
    const data = await this.request<{ scan: string }>(
      '/JSON/ascan/action/scan/',
      { url: targetUrl, recurse: 'true' },
    );
    return data.scan;
  }

  async getActiveScanStatus(scanId: string): Promise<number> {
    const data = await this.request<{ status: string }>(
      '/JSON/ascan/view/status/',
      { scanId },
    );
    return this.parseProgress(data.status);
  }

  async getAlerts(
    baseUrl: string,
    start = 0,
    count = 50,
  ): Promise<NormalizedZapFinding[]> {
    const safeStart = Math.max(0, Math.floor(start));
    const safeCount = Math.min(MAX_ALERTS_PAGE_SIZE, Math.max(1, Math.floor(count)));

    const data = await this.request<{ alerts: ZapRawAlert[] }>(
      '/JSON/core/view/alerts/',
      {
        baseurl: baseUrl,
        start: String(safeStart),
        count: String(safeCount),
      },
    );

    return (data.alerts ?? []).map(normalizeZapAlert);
  }

  private parseProgress(rawStatus: string): number {
    const parsed = Number.parseInt(rawStatus, 10);
    if (Number.isNaN(parsed)) {
      return 0;
    }
    return Math.min(100, Math.max(0, parsed));
  }

  private async request<T>(
    apiPath: string,
    params: Record<string, string> = {},
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${apiPath}`);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (this.apiKey) {
      headers['X-ZAP-API-Key'] = this.apiKey;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown error';
      this.logger.warn(`ZAP request failed for ${apiPath}: ${reason}`);
      throw new ServiceUnavailableException(
        'ไม่สามารถเชื่อมต่อกับ OWASP ZAP ได้ในขณะนี้ กรุณาตรวจสอบว่า Container ZAP กำลังทำงานอยู่',
      );
    }

    if (!response.ok) {
      this.logger.warn(`ZAP returned HTTP ${response.status} for ${apiPath}`);
      throw new ServiceUnavailableException(
        'OWASP ZAP ปฏิเสธคำขอหรือยังไม่พร้อมใช้งาน (ตรวจสอบ ZAP_API_KEY และสถานะ Container)',
      );
    }

    return (await response.json()) as T;
  }
}
