'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { AllowedTarget, ScanMode, ScanRecord } from '@/lib/types';

interface StartScanCardProps {
  targets: AllowedTarget[];
  onScanStarted: (scan: ScanRecord) => Promise<void>;
  onGoToTargets: () => void;
}

export function StartScanCard({
  targets,
  onScanStarted,
  onGoToTargets,
}: StartScanCardProps) {
  const activeTargets = targets.filter((t) => t.isActive);
  const [targetId, setTargetId] = useState(activeTargets[0]?.id ?? '');
  const [mode, setMode] = useState<ScanMode>('PASSIVE');
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedId =
    activeTargets.some((t) => t.id === targetId)
      ? targetId
      : (activeTargets[0]?.id ?? '');

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setError(null);
    setStarting(true);

    try {
      const created = await api.startScan({ targetId: selectedId, mode });
      await onScanStarted(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'สั่งเริ่มสแกนไม่สำเร็จ');
    } finally {
      setStarting(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-base font-semibold text-slate-100">
        สั่งสแกนหาช่องโหว่ใหม่ (New Scan)
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        เลือกเป้าหมายจาก Allowlist และเลือกระดับการสแกน (แนะนำ <span className="text-emerald-300">PASSIVE</span> สำหรับ Production)
      </p>

      {activeTargets.length === 0 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <span>ยังไม่มีเป้าหมายที่เปิดใช้งานใน Allowlist กรุณาเพิ่มเว็บไซต์ก่อนเริ่มสแกน</span>
          <button
            type="button"
            onClick={onGoToTargets}
            className="rounded-md bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
          >
            ไปเพิ่มเป้าหมาย
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleStart}
          className="mt-4 grid gap-3 sm:grid-cols-12"
        >
          <select
            value={selectedId}
            onChange={(e) => setTargetId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none sm:col-span-6"
          >
            {activeTargets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.baseUrl}
              </option>
            ))}
          </select>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ScanMode)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none sm:col-span-3"
          >
            <option value="PASSIVE">PASSIVE (ปลอดภัยสูง)</option>
            <option value="ACTIVE">ACTIVE (สแกนเชิงลึก)</option>
          </select>

          <button
            type="submit"
            disabled={starting}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 sm:col-span-3"
          >
            {starting ? 'กำลังเริ่มสแกน...' : 'เริ่มสแกน'}
          </button>
        </form>
      )}

      {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
    </section>
  );
}
