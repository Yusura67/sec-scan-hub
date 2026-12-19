'use client';

import { useCallback, useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { FindingsReport } from '@/features/findings/FindingsReport';
import { ScansList } from '@/features/scans/ScansList';
import { StartScanCard } from '@/features/scans/StartScanCard';
import { TargetsPanel } from '@/features/targets/TargetsPanel';
import { api } from '@/lib/api';
import type { AllowedTarget, ScanRecord, ZapHealth } from '@/lib/types';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'targets'>(
    'dashboard',
  );
  const [targets, setTargets] = useState<AllowedTarget[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
  const [zapHealth, setZapHealth] = useState<ZapHealth | null>(null);
  const [zapError, setZapError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const loadZapHealth = useCallback(async () => {
    try {
      const health = await api.getZapHealth();
      setZapHealth(health);
      setZapError(null);
    } catch (err) {
      setZapHealth(null);
      setZapError(err instanceof Error ? err.message : 'เชื่อมต่อ ZAP ไม่ได้');
    }
  }, []);

  const loadTargets = useCallback(async () => {
    try {
      const list = await api.listTargets();
      setTargets(list);
      setApiError(null);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'ไม่สามารถเชื่อมต่อ Backend API (localhost:4000) ได้',
      );
    }
  }, []);

  const loadScans = useCallback(async () => {
    try {
      const res = await api.listScans(1, 20);
      setScans(res.items);
      setSelectedScan((current) => {
        if (!current) return null;
        return res.items.find((s) => s.id === current.id) ?? current;
      });
    } catch {
      // Handled by loadTargets error banner
    }
  }, []);

  const handleSelectScan = useCallback(async (scanId: string) => {
    try {
      const detail = await api.getScan(scanId);
      setSelectedScan(detail);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'โหลดข้อมูลสแกนไม่สำเร็จ');
    }
  }, []);

  const handleSyncScan = useCallback(async (scanId: string) => {
    setSyncingId(scanId);
    try {
      const updated = await api.syncScan(scanId);
      setScans((prev) => prev.map((s) => (s.id === scanId ? updated : s)));
      setSelectedScan((current) =>
        current?.id === scanId ? updated : current,
      );
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'ซิงก์สถานะไม่สำเร็จ');
    } finally {
      setSyncingId(null);
    }
  }, []);

  useEffect(() => {
    void loadZapHealth();
    void loadTargets();
    void loadScans();
  }, [loadZapHealth, loadTargets, loadScans]);

  // Auto-poll running scans every 4 seconds
  useEffect(() => {
    const running = scans.filter((s) => s.status === 'RUNNING');
    if (running.length === 0) return;

    const timer = setInterval(() => {
      for (const scan of running) {
        void handleSyncScan(scan.id);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [scans, handleSyncScan]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        zapHealth={zapHealth}
        zapError={zapError}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {apiError && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {apiError}
          </div>
        )}

        {activeTab === 'targets' ? (
          <TargetsPanel targets={targets} onRefresh={loadTargets} />
        ) : (
          <div className="space-y-6">
            <StartScanCard
              targets={targets}
              onGoToTargets={() => setActiveTab('targets')}
              onScanStarted={async (scan) => {
                await loadScans();
                await handleSelectScan(scan.id);
              }}
            />

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ScansList
                  scans={scans}
                  selectedScanId={selectedScan?.id ?? null}
                  onSelect={(id) => void handleSelectScan(id)}
                  onSync={handleSyncScan}
                  syncingId={syncingId}
                />
              </div>
              <div className="lg:col-span-7">
                <FindingsReport scan={selectedScan} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
