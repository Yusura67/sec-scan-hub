'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { AllowedTarget } from '@/lib/types';

interface TargetsPanelProps {
  targets: AllowedTarget[];
  onRefresh: () => Promise<void>;
}

export function TargetsPanel({ targets, onRefresh }: TargetsPanelProps) {
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      await api.createTarget({
        name,
        baseUrl,
        description: description.trim() || undefined,
      });
      setName('');
      setBaseUrl('');
      setDescription('');
      setNotice('เพิ่มเป้าหมายเข้า Allowlist เรียบร้อยแล้ว');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เพิ่มเป้าหมายไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(target: AllowedTarget) {
    setError(null);
    try {
      await api.updateTarget(target.id, { isActive: !target.isActive });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปเดตสถานะไม่สำเร็จ');
    }
  }

  async function handleDelete(target: AllowedTarget) {
    setError(null);
    try {
      await api.deleteTarget(target.id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ลบเป้าหมายไม่สำเร็จ');
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-base font-semibold text-slate-100">
          เพิ่มเว็บไซต์เข้า Target Allowlist
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          ระบบจะอนุญาตให้สแกนเฉพาะโดเมนหรือ IP ที่ลงทะเบียนและเปิดใช้งานที่นี่เท่านั้น (มีระบบตรวจกัน SSRF อัตโนมัติ)
        </p>

        <form
          onSubmit={handleAdd}
          className="mt-4 grid gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="ชื่อระบบ (เช่น เว็บ HR ภายใน)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="url"
            required
            placeholder="https://app.company.local"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="หมายเหตุ (ไม่บังคับ)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <div className="flex items-center gap-3 sm:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {submitting ? 'กำลังตรวจสอบ...' : '+ เพิ่มเป้าหมาย'}
            </button>
            {notice && <span className="text-xs text-emerald-400">{notice}</span>}
            {error && <span className="text-xs text-rose-400">{error}</span>}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70">
        <div className="border-b border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-100">
            รายชื่อเป้าหมายใน Allowlist ({targets.length})
          </h3>
        </div>
        {targets.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            ยังไม่มีเป้าหมายในระบบ — เพิ่มเว็บไซต์ที่ต้องการทดสอบด้านบนได้เลยครับ
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">ชื่อระบบ</th>
                  <th className="px-5 py-3 font-medium">URL</th>
                  <th className="px-5 py-3 font-medium">สถานะ</th>
                  <th className="px-5 py-3 text-right font-medium">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {targets.map((target) => (
                  <tr key={target.id} className="hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-100">
                        {target.name}
                      </div>
                      {target.description && (
                        <div className="text-xs text-slate-400">
                          {target.description}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-emerald-300">
                      {target.baseUrl}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          target.isActive
                            ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                            : 'bg-slate-700/50 text-slate-400 ring-1 ring-slate-600'
                        }`}
                      >
                        {target.isActive ? 'เปิดใช้งาน' : 'ปิดชั่วคราว'}
                      </span>
                    </td>
                    <td className="space-x-2 px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggle(target)}
                        className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                      >
                        {target.isActive ? 'ปิด' : 'เปิด'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(target)}
                        className="rounded-md border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/15"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
