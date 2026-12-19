'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type {
  FindingRecord,
  FindingStatus,
  RiskLevel,
  ScanRecord,
} from '@/lib/types';

interface FindingsReportProps {
  scan: ScanRecord | null;
}

const RISK_META: Record<
  RiskLevel,
  { label: string; card: string; badge: string }
> = {
  HIGH: {
    label: 'สูง (High)',
    card: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    badge: 'bg-rose-500/20 text-rose-300 ring-rose-500/40',
  },
  MEDIUM: {
    label: 'ปานกลาง (Medium)',
    card: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    badge: 'bg-amber-500/20 text-amber-300 ring-amber-500/40',
  },
  LOW: {
    label: 'ต่ำ (Low)',
    card: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    badge: 'bg-sky-500/20 text-sky-300 ring-sky-500/40',
  },
  INFO: {
    label: 'ข้อมูล (Info)',
    card: 'border-slate-700 bg-slate-800/60 text-slate-300',
    badge: 'bg-slate-700/60 text-slate-300 ring-slate-600',
  },
};

const PAGE_SIZE = 10;

export function FindingsReport({ scan }: FindingsReportProps) {
  const [findings, setFindings] = useState<FindingRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | ''>('');
  const [statusFilter, setStatusFilter] = useState<FindingStatus | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFindings = useCallback(async () => {
    if (!scan) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.listFindings(scan.id, {
        page,
        limit: PAGE_SIZE,
        risk: riskFilter,
        status: statusFilter,
      });
      setFindings(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'โหลดรายงานไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [scan, page, riskFilter, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [scan?.id, riskFilter, statusFilter]);

  useEffect(() => {
    void loadFindings();
  }, [loadFindings, scan?.status, scan?.progress]);

  async function handleStatusChange(
    findingId: string,
    status: FindingStatus,
  ) {
    if (!scan) return;
    try {
      await api.updateFindingStatus(scan.id, findingId, status);
      await loadFindings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปเดตสถานะไม่สำเร็จ');
    }
  }

  if (!scan) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
        เลือกรอบการสแกนทางซ้ายเพื่อดูสรุปรายงานช่องโหว่ภาษาไทย
      </section>
    );
  }

  const summary = scan.summary ?? { HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(['HIGH', 'MEDIUM', 'LOW', 'INFO'] as RiskLevel[]).map((level) => (
          <div
            key={level}
            className={`rounded-xl border p-3.5 ${RISK_META[level].card}`}
          >
            <div className="text-xs opacity-80">{RISK_META[level].label}</div>
            <div className="mt-1 text-2xl font-bold">{summary[level]}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              รายงานช่องโหว่: {scan.target.name} ({total})
            </h3>
            <p className="font-mono text-xs text-slate-400">
              {scan.target.baseUrl}
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as RiskLevel | '')}
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="">ทุกระดับความเสี่ยง</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
              <option value="INFO">INFO</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as FindingStatus | '')
              }
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="">ทุกสถานะ</option>
              <option value="OPEN">OPEN (รอแก้ไข)</option>
              <option value="FIXED">FIXED (แก้ไขแล้ว)</option>
              <option value="FALSE_POSITIVE">FALSE_POSITIVE</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="px-5 py-3 text-xs text-rose-400">{error}</div>
        )}

        {loading ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            กำลังโหลดรายการช่องโหว่...
          </div>
        ) : findings.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            {scan.status === 'RUNNING'
              ? 'กำลังสแกนอยู่... เมื่อเสร็จสิ้นรายงานภาษาไทยจะแสดงที่นี่ครับ'
              : 'ไม่พบรายการช่องโหว่ตามเงื่อนไขที่เลือก'}
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {findings.map((item) => (
              <article key={item.id} className="space-y-2 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${RISK_META[item.risk].badge}`}
                      >
                        {item.risk}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        Plugin #{item.pluginId}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-100">
                      {item.titleTh || item.title}
                    </h4>
                    <p className="text-xs text-slate-400">{item.title}</p>
                  </div>

                  <select
                    value={item.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        item.id,
                        e.target.value as FindingStatus,
                      )
                    }
                    className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                  >
                    <option value="OPEN">OPEN (รอแก้ไข)</option>
                    <option value="FIXED">FIXED (แก้ไขแล้ว)</option>
                    <option value="FALSE_POSITIVE">FALSE_POSITIVE</option>
                  </select>
                </div>

                <div className="truncate rounded bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-emerald-300">
                  {item.method ? `${item.method} ` : ''}
                  {item.url}
                </div>

                {item.descriptionTh && (
                  <p className="text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-slate-200">ความเสี่ยง: </span>
                    {item.descriptionTh}
                  </p>
                )}
                {item.solutionTh && (
                  <p className="text-xs leading-relaxed text-emerald-200/90">
                    <span className="font-semibold text-emerald-300">แนวทางแก้ไข: </span>
                    {item.solutionTh}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-xs text-slate-400">
            <span>
              หน้า {page} / {totalPages}
            </span>
            <div className="space-x-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border border-slate-700 px-2.5 py-1 text-slate-200 disabled:opacity-40"
              >
                ก่อนหน้า
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-700 px-2.5 py-1 text-slate-200 disabled:opacity-40"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
