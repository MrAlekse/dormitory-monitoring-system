import React, { useState, useEffect } from 'react';
import Icon from './Icon';
import PasswordInput from './PasswordInput';
import { AvatarPicker } from './UI';

export function LoginCard({ role, setRole, onLogin, onGoRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  return (
    <section className="gsap-page glass-panel rounded-3xl max-w-md w-full p-7 sm:p-9">
      <div className="flex items-center gap-3 mb-6">
        <span className="w-11 h-11 rounded-2xl bg-lagoon-500 text-white grid place-items-center shadow-lg shadow-lagoon-500/25">
          <Icon name="building" className="w-5 h-5" />
        </span>
        <div>
          <div className="font-extrabold text-base tracking-wide text-ink-900 dark:text-white leading-tight">CHRONOBYTE</div>
          <div className="text-xs text-ink-400">Dormitory Monitoring System</div>
        </div>
      </div>

      <h1 className="text-2xl font-extrabold text-ink-900 dark:text-white tracking-tight">Sign in to your account</h1>
      <p className="mt-1.5 text-sm text-ink-600 dark:text-slate-300">
        {role === 'student'
          ? 'View open dormitory rooms at your university, track reservations, and manage your stay.'
          : 'Manage your university’s residents, rooms, rent payments, visitors, and maintenance.'}
      </p>

      <div className="mt-6 grid grid-cols-2 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80" role="tablist" aria-label="Account role">
        {[
          ['admin', 'Administrator'],
          ['student', 'Student']
        ].map(([r, label]) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={role === r}
            onClick={() => setRole(r)}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              role === r
                ? 'bg-white dark:bg-slate-700 text-ink-900 dark:text-white shadow-sm'
                : 'text-ink-600 dark:text-slate-400 hover:text-ink-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => { e.preventDefault(); onLogin(role, username, password); }}
      >
        <div>
          <label htmlFor="login-username" className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1.5">Username</label>
          <input
            id="login-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            placeholder={role === 'admin' ? 'Enter administrator username' : 'Enter your student username'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500 transition"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1.5">Password</label>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>
        <button type="submit" className="w-full py-3 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 text-white font-semibold text-sm shadow-md shadow-lagoon-500/25 transition">
          Sign in as {role === 'admin' ? 'Administrator' : 'Student'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-600 dark:text-slate-300">
        {role === 'admin' ? 'Registering a university admin?' : 'New student resident?'}{' '}
        <button type="button" onClick={() => onGoRegister(role)} className="font-semibold text-lagoon-600 dark:text-lagoon-400 hover:underline">
          Create {role === 'admin' ? 'an admin account' : 'a student account'}
        </button>
      </p>
    </section>
  );
}

export function RegisterCard({ initialRole = 'student', universities = [], takenAdminUniversities = [], onRegister, onGoLogin }) {
  const [accountRole, setAccountRole] = useState(initialRole);
  const firstOpenAdminUni = universities.find((u) => !takenAdminUniversities.includes(u)) || '';
  const [form, setForm] = useState({
    university: initialRole === 'admin' ? firstOpenAdminUni : (universities[0] || ''),
    name: '',
    contact: '',
    emergency_contact: '',
    address: '',
    avatar: '',
    username: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    setForm((f) => {
      if (accountRole === 'admin' && takenAdminUniversities.includes(f.university)) {
        return { ...f, university: firstOpenAdminUni };
      }
      if (accountRole === 'student' && !f.university && universities.length) {
        return { ...f, university: universities[0] };
      }
      return f;
    });
  }, [accountRole, firstOpenAdminUni, takenAdminUniversities, universities]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const allUniversitiesHaveAdmin = accountRole === 'admin' && universities.every((u) => takenAdminUniversities.includes(u));

  return (
    <section className="gsap-page glass-panel rounded-3xl max-w-lg w-full p-7 sm:p-9 my-6">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-10 h-10 rounded-xl bg-lagoon-500 text-white grid place-items-center shadow-lg shadow-lagoon-500/25">
          <Icon name="building" className="w-5 h-5" />
        </span>
        <div>
          <div className="font-extrabold text-base tracking-wide text-ink-900 dark:text-white leading-tight">CHRONOBYTE</div>
          <div className="text-xs text-ink-400">Account Registration</div>
        </div>
      </div>

      <h1 className="text-2xl font-extrabold text-ink-900 dark:text-white tracking-tight">
        Create {accountRole === 'admin' ? 'an administrator' : 'a student'} account
      </h1>
      <p className="mt-1 text-sm text-ink-600 dark:text-slate-300">
        {accountRole === 'admin'
          ? 'Select your university to register as its dormitory administrator. Each university can only have one admin.'
          : 'Select your university, add a profile picture for easy identification, and browse open rooms.'}
      </p>

      <div className="mt-5 grid grid-cols-2 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80" role="tablist" aria-label="Sign up role">
        {[
          ['student', 'Student'],
          ['admin', 'Administrator']
        ].map(([r, label]) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={accountRole === r}
            onClick={() => setAccountRole(r)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              accountRole === r
                ? 'bg-white dark:bg-slate-700 text-ink-900 dark:text-white shadow-sm'
                : 'text-ink-600 dark:text-slate-400 hover:text-ink-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form className="mt-5 space-y-3.5" onSubmit={(e) => { e.preventDefault(); onRegister({ ...form, role: accountRole }); }}>
        <div>
          <label htmlFor="reg-university" className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">University *</label>
          <select
            id="reg-university"
            value={form.university}
            onChange={set('university')}
            required
            disabled={allUniversitiesHaveAdmin}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500"
          >
            <option value="" disabled>Select your university...</option>
            {universities.map((uni) => {
              const adminTaken = accountRole === 'admin' && takenAdminUniversities.includes(uni);
              return (
                <option key={uni} value={uni} disabled={adminTaken}>
                  {uni}{adminTaken ? ' — Admin already registered' : ''}
                </option>
              );
            })}
          </select>
          {accountRole === 'admin' && (
            <p className="mt-1 text-[11px] text-ink-400">
              {allUniversitiesHaveAdmin
                ? 'Every university in the list already has an administrator.'
                : 'Only universities without an administrator can be selected (1 admin per university).'}
            </p>
          )}
        </div>

        {accountRole === 'student' && (
          <AvatarPicker
            value={form.avatar}
            name={form.name || 'Student'}
            onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
            label="Student Profile Picture (for easy identification)"
          />
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">
            {accountRole === 'admin' ? 'Administrator / Office name *' : 'Full name *'}
          </label>
          <input
            value={form.name}
            onChange={set('name')}
            required
            placeholder={accountRole === 'admin' ? 'e.g. LNU Dormitory Office' : 'e.g. Juan Dela Cruz'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500"
          />
        </div>

        {accountRole === 'student' && (
          <>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Contact number *</label>
                <input value={form.contact} onChange={set('contact')} required placeholder="09XX-XXX-XXXX" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Emergency contact</label>
                <input value={form.emergency_contact} onChange={set('emergency_contact')} placeholder="Name and phone number" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Home address</label>
              <input value={form.address} onChange={set('address')} placeholder="City / Municipality, Province" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Username *</label>
          <input value={form.username} onChange={set('username')} required minLength={3} placeholder="At least 3 letters or numbers" className="w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Password *</label>
            <PasswordInput value={form.password} onChange={set('password')} minLength={6} autoComplete="new-password" placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-slate-300 mb-1">Confirm password *</label>
            <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} minLength={6} autoComplete="new-password" placeholder="Re-enter password" />
          </div>
        </div>
        <button
          type="submit"
          disabled={allUniversitiesHaveAdmin}
          className="w-full py-3 rounded-xl bg-lagoon-500 hover:bg-lagoon-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-md shadow-lagoon-500/25 transition"
        >
          {accountRole === 'admin' ? 'Create Administrator Account' : 'Create Student Account'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-600 dark:text-slate-300">
        Already have an account?{' '}
        <button type="button" onClick={() => onGoLogin(accountRole)} className="font-semibold text-lagoon-600 dark:text-lagoon-400 hover:underline">
          Sign in
        </button>
      </p>
    </section>
  );
}
