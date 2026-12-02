import React, { useState } from 'react';
import Icon from '../components/Icon';
import PasswordInput from '../components/PasswordInput';

export function SettingsView({ admin, onSaveProfile, onExportJSON, onImportJSON, onReset }) {
  const [name, setName] = useState(admin?.name || '');
  const [username, setUsername] = useState(admin?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  return (
    <div className="gsap-page space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Account & System Backup</h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">Update CHRONOBYTE administrator credentials, export or import backups, or reset system data.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <section className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Icon name="shield" className="w-5 h-5 text-lagoon-500" />
            <h2 className="text-base font-bold text-ink-900 dark:text-white">Administrator Credentials</h2>
          </div>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              onSaveProfile({ name, username, currentPassword, newPassword });
              setCurrentPassword('');
              setNewPassword('');
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Assigned University (1 Admin per University)</label>
              <input value={admin?.university || 'Not assigned'} disabled className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-ink-500 dark:text-slate-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Display Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Username</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-ink-400">Change Password (optional)</div>
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">Current Password</label>
                <PasswordInput value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required={Boolean(newPassword)} placeholder="Required only when changing password" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-600 dark:text-slate-300 mb-1">New Password</label>
                <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required={false} minLength={6} autoComplete="new-password" placeholder="Min. 6 characters" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white text-sm font-semibold shadow-sm transition">
              Save Administrator Settings
            </button>
          </form>
        </section>

        <section className="glass-panel rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-ink-900 dark:text-white">Data Backup & Restore</h2>
            <p className="mt-1 text-xs text-ink-600 dark:text-slate-400">Export your entire CHRONOBYTE database as JSON or restore from a previous backup.</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button type="button" onClick={onExportJSON} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-lagoon-500 hover:bg-lagoon-600 text-white transition">
                <Icon name="download" className="w-4 h-4" /> Export JSON Backup
              </button>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition cursor-pointer">
                <Icon name="upload" className="w-4 h-4" /> Import JSON Backup
                <input type="file" accept="application/json" className="hidden" onChange={(e) => { onImportJSON(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200/70 dark:border-slate-800">
            <h3 className="text-sm font-bold text-rose-600 dark:text-rose-400">Reset System Data</h3>
            <p className="mt-1 text-xs text-ink-600 dark:text-slate-400">Clear all residents, assignments, payments, visitors, maintenance tickets, and reservations.</p>
            <button type="button" onClick={onReset} className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 transition">
              <Icon name="refresh" className="w-3.5 h-3.5" /> Reset All Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
