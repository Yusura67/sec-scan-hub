export type ScanMode = 'PASSIVE' | 'ACTIVE';
export type ScanStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
export type FindingStatus = 'OPEN' | 'FIXED' | 'FALSE_POSITIVE';

export interface AllowedTarget {
  id: string;
  name: string;
  baseUrl: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface RiskSummary {
  HIGH: number;
  MEDIUM: number;
  LOW: number;
  INFO: number;
}

export interface ScanRecord {
  id: string;
  targetId: string;
  mode: ScanMode;
  status: ScanStatus;
  progress: number;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  target: {
    id: string;
    name: string;
    baseUrl: string;
  };
  _count?: { findings: number };
  summary?: RiskSummary;
}

export interface FindingRecord {
  id: string;
  scanId: string;
  pluginId: string;
  risk: RiskLevel;
  confidence: string | null;
  title: string;
  titleTh: string | null;
  url: string;
  method: string | null;
  param: string | null;
  evidence: string | null;
  descriptionTh: string | null;
  solutionTh: string | null;
  status: FindingStatus;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ZapHealth {
  status: 'ok';
  version: string;
}
