'use client';

import type { ZapHealth } from '@/lib/types';

interface NavbarProps {
  activeTab: 'dashboard' | 'targets';
  onTabChange: (tab: 'dashboard' | 'targets') => void;
  zapHealth: ZapHealth | null;
  zapError: string | null;
}

export function Navbar({
  activeTab,
  onTabChange,
  zapHealth,
  zapError,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-100">
              sec-scan-hub
            </h1>
            <p className="text-xs text-slate-400">
              Self-hosted DAST Portal • OWASP ZAP
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-lg bg-slate-900 p-1 ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            ภาพรวม & สแกน
          </button>
          <button
            type="button"
            onClick={() => onTabChange('targets')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
              activeTab === 'targets'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            เป้าหมาย (Allowlist)
          </button>
        </nav>

        <div className="flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs ring-1 ring-slate-800">
          <span
            className={`h-2 w-2 rounded-full ${
              zapHealth
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                : zapError
                  ? 'bg-rose-400'
                  : 'animate-pulse bg-amber-400'
            }`}
          />
          <span className="text-slate-300">
            {zapHealth
              ? `ZAP v${zapHealth.version} พร้อมใช้งาน`
              : zapError
                ? 'เชื่อมต่อ ZAP ไม่ได้'
                : 'กำลังเช็ก ZAP...'}
          </span>
        </div>
      </div>
    </header>
  );
}
