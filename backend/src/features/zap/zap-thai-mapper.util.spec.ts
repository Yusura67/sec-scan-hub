import { RiskLevel } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import {
  mapZapRiskToLevel,
  normalizeZapAlert,
} from './zap-thai-mapper.util.js';

describe('zap-thai-mapper.util', () => {
  it('maps ZAP risk strings to Prisma RiskLevel enum', () => {
    expect(mapZapRiskToLevel('High')).toBe(RiskLevel.HIGH);
    expect(mapZapRiskToLevel('medium')).toBe(RiskLevel.MEDIUM);
    expect(mapZapRiskToLevel('Low')).toBe(RiskLevel.LOW);
    expect(mapZapRiskToLevel('Informational')).toBe(RiskLevel.INFO);
    expect(mapZapRiskToLevel(undefined)).toBe(RiskLevel.INFO);
  });

  it('localizes known pluginId alerts into Thai + technical terms', () => {
    const result = normalizeZapAlert({
      pluginId: '10038',
      alert: 'Content Security Policy (CSP) Header Not Set',
      risk: 'Medium',
      confidence: 'High',
      url: 'https://app.org.local/',
      method: 'GET',
    });

    expect(result.risk).toBe(RiskLevel.MEDIUM);
    expect(result.titleTh).toContain('CSP');
    expect(result.solutionTh).toContain('Content-Security-Policy');
  });

  it('provides a safe Thai fallback for unmapped pluginIds', () => {
    const result = normalizeZapAlert({
      pluginId: '99999',
      alert: 'Custom Security Notice',
      risk: 'Low',
      url: 'https://app.org.local/page',
    });

    expect(result.risk).toBe(RiskLevel.LOW);
    expect(result.titleTh).toContain('Custom Security Notice');
    expect(result.descriptionTh.length).toBeGreaterThan(0);
    expect(result.solutionTh.length).toBeGreaterThan(0);
  });
});
