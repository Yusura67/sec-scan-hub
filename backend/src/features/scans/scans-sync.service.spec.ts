import { ScanMode } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { calculateScanProgress } from './scans-sync.service.js';

describe('calculateScanProgress', () => {
  it('uses spider progress directly for PASSIVE mode', () => {
    expect(calculateScanProgress(ScanMode.PASSIVE, 0, null)).toBe(0);
    expect(calculateScanProgress(ScanMode.PASSIVE, 65, null)).toBe(65);
    expect(calculateScanProgress(ScanMode.PASSIVE, 120, null)).toBe(100);
  });

  it('weights spider at 30% and active scan at 70% for ACTIVE mode', () => {
    expect(calculateScanProgress(ScanMode.ACTIVE, 50, 0)).toBe(15);
    expect(calculateScanProgress(ScanMode.ACTIVE, 100, 0)).toBe(30);
    expect(calculateScanProgress(ScanMode.ACTIVE, 100, 50)).toBe(65);
    expect(calculateScanProgress(ScanMode.ACTIVE, 100, 100)).toBe(100);
  });
});
