import { BadRequestException } from '@nestjs/common';

const BLOCKED_HOSTNAMES = new Set([
  'metadata.google.internal',
  'metadata.goog',
  '169.254.169.254',
  '0.0.0.0',
  '::',
]);

/**
 * Validates a scan target URL against basic SSRF rules and normalizes it to its origin.
 * Allows http/https URLs for organizational apps (including internal IPs/localhost for staging),
 * while blocking link-local metadata endpoints and embedded credentials.
 */
export function validateAndNormalizeTargetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    throw new BadRequestException('รูปแบบ URL ไม่ถูกต้อง (กรุณาระบุ http:// หรือ https://)');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BadRequestException('รองรับเฉพาะโปรโตคอล http:// หรือ https:// เท่านั้น');
  }

  if (parsed.username || parsed.password) {
    throw new BadRequestException('ไม่อนุญาตให้ฝัง Username หรือ Password ใน URL');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || BLOCKED_HOSTNAMES.has(hostname) || isLinkLocalIpv4(hostname)) {
    throw new BadRequestException('URL เป้าหมายไม่อยู่ในขอบเขตที่ปลอดภัยสำหรับการใช้งาน');
  }

  return parsed.origin;
}

function isLinkLocalIpv4(hostname: string): boolean {
  const parts = hostname.split('.');
  if (parts.length !== 4 || parts.some((part) => !/^\d+$/.test(part))) {
    return false;
  }

  const [first, second] = parts.map(Number);
  return first === 169 && second === 254;
}
