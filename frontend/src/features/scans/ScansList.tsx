'use client';

import type { ScanRecord, ScanStatus } from '@/lib/types';

interface ScansListProps {
  scans: ScanRecord[];
  selectedScanId: string | null;
  onSelect: (scanId: string) => void;
  onSync: (scanId: string) => Promise<void>;
  syncingId: string | null;
}

const STATUS_STYLES: Record<ScanStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'รอดำเนินการ',
    className: 'bg-slate-700/50 text-slate-300 ring-slate-600',
  },
  RUNNING: {
    label: 'กำลังสแกน',
    className: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  },
  COMPLETED: {
    label: 'เสร็จสิ้น',
    className: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  },
  FAILED: {
    label: 'ล้มเหลว',
    className: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
  },
};

export function ScansList({
  scans,
  selectedScanId,
  onSelect,
  onSync,
  syncingId,
}: ScansListProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70">
      <div className="border-b border-slate-800 px-5 py-3.5">
        <h3 className="text-sm font-semibold text-slate-100">
          ประวัติการสแกนล่าสุด ({scans.length})
        </h3>
      </div>

      {scans.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-400">
          ยังไม่มีประวัติการสแกน — เลือกเป้าหมายด้านบนแล้วกด &quot;เริ่มสแกน&quot; ได้เลยครับ
        </div>
      ) : (
        <ul className="divide-y divide-slate-800/70">
          {scans.map((scan) => {
            const badge = STATUS_STYLES[scan.status];
            const isSelected = scan.id === selectedScanId;
            return (
              <li
                key={scan.id}
                onClick={() => onSelect(scan.id)}
                className={`cursor-pointer px-5 py-3.5 transition ${
                  isSelected ? 'bg-slate-800/70' : 'hover:bg-slate-800/35'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-slate-100">
                        {scan.target.name}
                      </span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                        {scan.mode}
                      </span>
                    </div>
                    <div className="truncate font-mono text-xs text-slate-400">
                      {scan.target.baseUrl}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {scan.status === 'RUNNING' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onSync(scan.id);
                        }}
                        disabled={syncingId === scan.id}
                        className="rounded-md border border-sky-500/40 px-2 py-0.5 text-xs text-sky-300 hover:bg-sky-500/15 disabled:opacity-50"
                      >
                        {syncingId === scan.id ? '...' : 'อัปเดต'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        scan.status === 'FAILED'
                          ? 'bg-rose-500'
                          : scan.status === 'COMPLETED'
                            ? 'bg-emerald-500'
                            : 'bg-sky-400'
                      }`}
                      style={{ width: `${scan.progress}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs text-slate-300">
                    {scan.progress}%
                  </span>
                  {scan._count && (
                    <span className="text-xs text-slate-400">
                      {scan._count.findings} รายการ
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
