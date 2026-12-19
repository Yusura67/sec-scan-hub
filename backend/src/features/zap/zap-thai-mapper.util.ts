import { RiskLevel } from '@prisma/client';
import type {
  LocalizedAlertText,
  NormalizedZapFinding,
  ZapRawAlert,
} from './zap.types.js';

/**
 * Dictionary of common OWASP ZAP plugin IDs mapped to Thai + technical explanations.
 * Add more plugin IDs over time as your organization encounters new findings.
 */
const THAI_ALERT_DICTIONARY: Record<string, LocalizedAlertText> = {
  '10038': {
    titleTh: 'ไม่ได้ตั้งค่า Content Security Policy (CSP) Header',
    descriptionTh:
      'เว็บไซต์ไม่ได้ส่ง HTTP Header ชื่อ Content-Security-Policy ทำให้มีความเสี่ยงสูงขึ้นหากถูกโจมตีแบบ Cross-Site Scripting (XSS) หรือการแทรกสคริปต์แปลกปลอม',
    solutionTh:
      'กำหนดค่า Content-Security-Policy ที่ Web Server หรือ Middleware เพื่อระบุแหล่งที่มาของสคริปต์ รูปภาพ และสไตล์ชีตที่อนุญาตให้โหลดได้',
  },
  '10020': {
    titleTh: 'ขาดการป้องกัน Clickjacking (Missing Anti-clickjacking Header)',
    descriptionTh:
      'หน้าเว็บไม่ได้ตั้งค่า X-Frame-Options หรือ CSP frame-ancestors ทำให้ผู้ไม่หวังดีอาจนำหน้าเว็บไปซ้อนใน iframe เพื่อหลอกให้ผู้ใช้กดปุ่มโดยไม่รู้ตัว',
    solutionTh:
      'เพิ่ม Header `X-Frame-Options: DENY` (หรือ `SAMEORIGIN`) และ/หรือกำหนด `frame-ancestors` ใน CSP',
  },
  '10021': {
    titleTh: 'ไม่ได้ตั้งค่า X-Content-Type-Options Header',
    descriptionTh:
      'เบราว์เซอร์อาจเดาชนิดไฟล์ (MIME-sniffing) เอง ซึ่งอาจนำไปสู่การรันไฟล์อันตรายแทนที่ไฟล์ปกติได้',
    solutionTh: 'เพิ่ม HTTP Response Header: `X-Content-Type-Options: nosniff`',
  },
  '10035': {
    titleTh: 'ไม่ได้เปิดใช้ Strict-Transport-Security (HSTS)',
    descriptionTh:
      'เว็บไซต์ HTTPS ไม่ได้บังคับให้เบราว์เซอร์เชื่อมต่อผ่าน HTTPS เสมอ อาจเสี่ยงต่อการถูกดาวน์เกรดเป็น HTTP (Man-in-the-Middle)',
    solutionTh:
      'เพิ่ม Header `Strict-Transport-Security: max-age=31536000; includeSubDomains` บนเซิร์ฟเวอร์ที่ใช้ HTTPS',
  },
  '10010': {
    titleTh: 'Cookie ไม่มี Flag HttpOnly',
    descriptionTh:
      'Cookie นี้สามารถถูกอ่านผ่าน JavaScript ได้ หากเกิดช่องโหว่ XSS ผู้โจมตีอาจขโมย Session Cookie ไปสวมรอยได้',
    solutionTh: 'ตั้งค่าแอตทริบิวต์ `HttpOnly` ให้กับ Session Cookie ทุกตัว',
  },
  '10011': {
    titleTh: 'Cookie ไม่มี Flag Secure',
    descriptionTh:
      'Cookie อาจถูกส่งผ่านการเชื่อมต่อ HTTP ที่ไม่ได้เข้ารหัส ทำให้เสี่ยงต่อการถูกดักฟังข้อมูลระหว่างทาง',
    solutionTh: 'ตั้งค่าแอตทริบิวต์ `Secure` ให้กับ Cookie เมื่อใช้งานบน HTTPS',
  },
  '10054': {
    titleTh: 'Cookie ไม่มี Flag SameSite',
    descriptionTh:
      'Cookie ไม่ได้จำกัดการส่งข้ามโดเมน ทำให้มีความเสี่ยงต่อการโจมตีแบบ Cross-Site Request Forgery (CSRF)',
    solutionTh: 'กำหนดแอตทริบิวต์ `SameSite=Lax` หรือ `SameSite=Strict` ให้กับ Cookie',
  },
  '10036': {
    titleTh: 'เปิดเผยเวอร์ชันของ Server ผ่าน HTTP Header',
    descriptionTh:
      'Header `Server` แสดงชื่อและเวอร์ชันของซอฟต์แวร์ ทำให้ผู้โจมตีใช้ค้นหาช่องโหว่ที่ตรงกับเวอร์ชันได้ง่ายขึ้น',
    solutionTh: 'ซ่อนหรือตัดข้อมูลเวอร์ชันออกจาก `Server` และ `X-Powered-By` Header',
  },
  '10202': {
    titleTh: 'ไม่พบ Anti-CSRF Tokens ในฟอร์ม',
    descriptionTh:
      'ฟอร์มหรือคำสั่งเปลี่ยนแปลงข้อมูลไม่มี Token ป้องกัน CSRF อาจถูกเว็บไซต์อื่นหลอกส่งคำสั่งในนามผู้ใช้ที่ล็อกอินอยู่',
    solutionTh: 'เพิ่ม Anti-CSRF Token ในฟอร์มที่แก้ไขข้อมูล และตรวจสอบค่า Token ฝั่งเซิร์ฟเวอร์ทุกครั้ง',
  },
  '40012': {
    titleTh: 'พบความเสี่ยง Cross-Site Scripting (Reflected XSS)',
    descriptionTh:
      'ข้อมูลที่ผู้ใช้ส่งเข้ามาถูกสะท้อนกลับไปแสดงบนหน้าเว็บโดยไม่ผ่านการกรองหรือ Encode อาจถูกใช้รันสคริปต์อันตรายในเบราว์เซอร์ของผู้ใช้',
    solutionTh: 'ทำ Output Encoding ตามบริบท (HTML/JS/URL), ตรวจสอบ Input ฝั่งเซิร์ฟเวอร์ และตั้งค่า CSP',
  },
  '40018': {
    titleTh: 'พบความเสี่ยง SQL Injection',
    descriptionTh:
      'พารามิเตอร์ที่รับเข้ามาอาจถูกนำไปประกอบเป็นคำสั่ง SQL โดยตรง ทำให้ผู้โจมตีสามารถเข้าถึงหรือแก้ไขข้อมูลในฐานข้อมูลได้',
    solutionTh: 'ใช้ Parameterized Queries / Prepared Statements หรือ ORM (เช่น Prisma) และห้ามต่อ String เป็นคำสั่ง SQL โดยตรง',
  },
};

export function mapZapRiskToLevel(risk?: string): RiskLevel {
  switch (risk?.trim().toLowerCase()) {
    case 'high':
      return RiskLevel.HIGH;
    case 'medium':
      return RiskLevel.MEDIUM;
    case 'low':
      return RiskLevel.LOW;
    default:
      return RiskLevel.INFO;
  }
}

export function localizeZapAlert(alert: ZapRawAlert): LocalizedAlertText {
  const mapped = THAI_ALERT_DICTIONARY[alert.pluginId];
  if (mapped) {
    return mapped;
  }

  return {
    titleTh: `พบรายการแจ้งเตือนด้านความปลอดภัย: ${alert.alert}`,
    descriptionTh:
      alert.description?.trim() ||
      'OWASP ZAP ตรวจพบประเด็นด้านความปลอดภัยที่ควรตรวจสอบเพิ่มเติม (ยังไม่มีคำอธิบายภาษาไทยเฉพาะสำหรับกฎนี้)',
    solutionTh:
      alert.solution?.trim() ||
      'ตรวจสอบรายละเอียดทางเทคนิคตามมาตรฐาน OWASP และปรับการตั้งค่าหรือโค้ดในจุดที่ได้รับผลกระทบ',
  };
}

export function normalizeZapAlert(alert: ZapRawAlert): NormalizedZapFinding {
  const localized = localizeZapAlert(alert);

  return {
    pluginId: String(alert.pluginId ?? 'unknown'),
    risk: mapZapRiskToLevel(alert.risk),
    confidence: alert.confidence?.trim() || null,
    title: alert.alert?.trim() || 'Unknown Alert',
    titleTh: localized.titleTh,
    url: alert.url?.trim() || '',
    method: alert.method?.trim() || null,
    param: alert.param?.trim() || null,
    evidence: alert.evidence?.trim() || null,
    descriptionTh: localized.descriptionTh,
    solutionTh: localized.solutionTh,
  };
}
