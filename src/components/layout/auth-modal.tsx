'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, UserCheck } from 'lucide-react';
import { registerUser, signIn, signOut } from '@/actions/auth';
import {
  DEPARTMENTS,
  YEARS_OF_STUDY,
  type Department,
  type YearOfStudy,
} from '@/lib/constants';
import { registerSchema, signInSchema } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

export function AuthControls({
  currentUser,
}: {
  currentUser: { id: string; name: string; college: string } | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [pending, startTransition] = useTransition();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState<Department>(DEPARTMENTS[0]);
  const [year, setYear] = useState<YearOfStudy>(YEARS_OF_STUDY[0]);
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  function openModal(nextTab: 'signin' | 'register') {
    setTab(nextTab);
    setError(null);
    setOpen(true);
  }

  function handleSignOut() {
    startTransition(async () => {
      const res = await signOut();
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      router.refresh();
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (tab === 'signin') {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        const fe = parsed.error.flatten().fieldErrors;
        setError(fe.email?.[0] ?? fe.password?.[0] ?? 'Check your inputs.');
        return;
      }
      startTransition(async () => {
        const res = await signIn(parsed.data);
        if (!res.success) {
          setError(res.error);
          return;
        }
        setOpen(false);
        setPassword('');
        router.refresh();
      });
      return;
    }

    const parsed = registerSchema.safeParse({
      name,
      email,
      college,
      department,
      year,
      linkedinUrl,
      password,
      githubUrl,
    });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      setError(
        fe.name?.[0] ??
          fe.email?.[0] ??
          fe.college?.[0] ??
          fe.department?.[0] ??
          fe.year?.[0] ??
          fe.linkedinUrl?.[0] ??
          fe.password?.[0] ??
          fe.githubUrl?.[0] ??
          'Check your inputs.'
      );
      return;
    }
    startTransition(async () => {
      const res = await registerUser(parsed.data);
      if (!res.success) {
        setError(res.error);
        return;
      }
      setOpen(false);
      setPassword('');
      router.refresh();
    });
  }

  if (currentUser) {
    return (
      <div className="flex items-center gap-2">
        <span
          title={currentUser.college}
          className="hidden items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 md:inline-flex"
        >
          <UserCheck className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
          <span>{currentUser.name}</span>
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={handleSignOut}
          aria-label="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden />
          <span>Sign Out</span>
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => openModal('signin')}
      >
        Sign In
      </Button>

      <Modal
        open={open}
        onClose={() => !pending && setOpen(false)}
        title={tab === 'signin' ? 'Sign In to HackBoard' : 'Create Account'}
      >
        <div className="mb-4 flex gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              setError(null);
            }}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              tab === 'signin'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              tab === 'register'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              {error}
            </div>
          )}

          {tab === 'register' && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Asha Raman"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
              <div>
                <label
                  htmlFor="auth-college"
                  className="block text-xs font-medium text-slate-700"
                >
                  College / University
                </label>
                <input
                  id="auth-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="PSG College of Technology"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="auth-department"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Department
                  </label>
                  <select
                    id="auth-department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as Department)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="auth-year"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Year of Study
                  </label>
                  <select
                    id="auth-year"
                    value={year}
                    onChange={(e) => setYear(e.target.value as YearOfStudy)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    {YEARS_OF_STUDY.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-slate-700"
            >
              College Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="asha.raman@psg.example.edu"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>

          {tab === 'register' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="auth-linkedin"
                  className="block text-xs font-medium text-slate-700"
                >
                  LinkedIn URL (optional)
                </label>
                <input
                  id="auth-linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
              <div>
                <label
                  htmlFor="auth-github"
                  className="block text-xs font-medium text-slate-700"
                >
                  GitHub URL (optional)
                </label>
                <input
                  id="auth-github"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {tab === 'signin' && (
            <p className="text-[11px] text-slate-500">
              Seeded demo account: <code>asha.raman@psg.example.edu</code> /{' '}
              <code>password123</code>
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending
                ? 'Please wait…'
                : tab === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
