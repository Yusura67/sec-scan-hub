import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { validateAndNormalizeTargetUrl } from './url-validator.util.js';

describe('validateAndNormalizeTargetUrl', () => {
  it('normalizes valid https URLs to their origin', () => {
    expect(validateAndNormalizeTargetUrl('https://app.org.local/login?x=1')).toBe(
      'https://app.org.local',
    );
  });

  it('allows http URLs with explicit port', () => {
    expect(validateAndNormalizeTargetUrl('http://localhost:3001/test')).toBe(
      'http://localhost:3001',
    );
  });

  it('rejects non-http protocols', () => {
    expect(() => validateAndNormalizeTargetUrl('file:///etc/passwd')).toThrow(
      BadRequestException,
    );
  });

  it('rejects embedded credentials in URL', () => {
    expect(() =>
      validateAndNormalizeTargetUrl('https://admin:secret@example.com'),
    ).toThrow(BadRequestException);
  });

  it('blocks cloud metadata and link-local IPs', () => {
    expect(() =>
      validateAndNormalizeTargetUrl('http://169.254.169.254/latest/meta-data/'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateAndNormalizeTargetUrl('http://metadata.google.internal/'),
    ).toThrow(BadRequestException);
  });
});
