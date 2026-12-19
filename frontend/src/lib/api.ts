import type {
  AllowedTarget,
  FindingRecord,
  FindingStatus,
  PaginatedResponse,
  RiskLevel,
  ScanMode,
  ScanRecord,
  ZapHealth,
} from './types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ??
  'http://localhost:4000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `เกิดข้อผิดพลาด (HTTP ${response.status})`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Keep default error message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const api = {
  getZapHealth: () => request<ZapHealth>('/zap/health'),

  listTargets: (activeOnly = false) =>
    request<AllowedTarget[]>(`/targets${activeOnly ? '?activeOnly=true' : ''}`),

  createTarget: (payload: {
    name: string;
    baseUrl: string;
    description?: string;
  }) =>
    request<AllowedTarget>('/targets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTarget: (
    id: string,
    payload: { name?: string; description?: string; isActive?: boolean },
  ) =>
    request<AllowedTarget>(`/targets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteTarget: (id: string) =>
    request<{ deleted: true; id: string }>(`/targets/${id}`, {
      method: 'DELETE',
    }),

  startScan: (payload: { targetId: string; mode: ScanMode }) =>
    request<ScanRecord>('/scans', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listScans: (page = 1, limit = 10) =>
    request<PaginatedResponse<ScanRecord>>(`/scans?page=${page}&limit=${limit}`),

  getScan: (id: string) => request<ScanRecord>(`/scans/${id}`),

  syncScan: (id: string) =>
    request<ScanRecord>(`/scans/${id}/sync`, { method: 'POST' }),

  listFindings: (
    scanId: string,
    params: {
      page?: number;
      limit?: number;
      risk?: RiskLevel | '';
      status?: FindingStatus | '';
    } = {},
  ) => {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 1));
    query.set('limit', String(params.limit ?? 10));
    if (params.risk) query.set('risk', params.risk);
    if (params.status) query.set('status', params.status);
    return request<PaginatedResponse<FindingRecord>>(
      `/scans/${scanId}/findings?${query.toString()}`,
    );
  },

  updateFindingStatus: (
    scanId: string,
    findingId: string,
    status: FindingStatus,
  ) =>
    request<FindingRecord>(`/scans/${scanId}/findings/${findingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
