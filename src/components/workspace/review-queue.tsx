'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { decideApplication } from '@/actions/application';
import { Badge, statusTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserMeta } from '@/components/ui/user-meta';
import { useToast } from '@/components/ui/toast';
import type { WorkspaceData } from '@/lib/workspace-queries';

type ReviewPitch = WorkspaceData['reviewPitches'][number];
type ReviewRole = ReviewPitch['roles'][number];

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

function RoleReviewGroup({ role }: { role: ReviewRole }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [apps, setApps] = useState(role.applications);
  const [filled, setFilled] = useState(role.filledSlots);
  const [total, setTotal] = useState(role.totalSlots);
  const [roleFull, setRoleFull] = useState(role.status === 'FULL');
  const [rolloverNote, setRolloverNote] = useState(false);

  function decide(
    applicationId: string,
    decision: 'ACCEPT' | 'WAITLIST' | 'REJECT'
  ) {
    const prevApps = apps;
    const target =
      decision === 'ACCEPT'
        ? 'ACCEPTED'
        : decision === 'REJECT'
          ? 'REJECTED'
          : 'WAITLISTED';
    setApps((cur) =>
      cur.map((a) => (a.id === applicationId ? { ...a, status: target } : a))
    );

    startTransition(async () => {
      const res = await decideApplication({ applicationId, decision });
      if (!res.success || !res.data) {
        setApps(prevApps);
        toast.error(res.error ?? 'Could not update applicant.');
        return;
      }
      const d = res.data;
      setFilled(d.roleFilled);
      setTotal(d.roleTotal);
      setRoleFull(d.roleFull);
      if (d.roleFull) {
        setRolloverNote(true);
        setApps((cur) =>
          cur.map((a) =>
            a.status === 'PENDING' ? { ...a, status: 'WAITLISTED' } : a
          )
        );
      } else {
        setRolloverNote(false);
      }
      router.refresh();
    });
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">{role.title}</h3>
          <Badge tone={roleFull ? 'amber' : 'emerald'}>
            {roleFull ? 'FULL' : 'OPEN'}
          </Badge>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums">
          {filled}/{total} filled
        </span>
      </div>

      {rolloverNote && (
        <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
          Role filled — remaining applicants waitlisted
        </p>
      )}

      <ul className="mt-3 space-y-3">
        {apps.map((a) => (
          <li
            key={a.id}
            className="rounded-lg border border-slate-200 bg-white p-3.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {a.user.name}
                  </p>
                  <UserMeta
                    name={a.user.name}
                    department={a.user.department}
                    year={a.user.year}
                    linkedinUrl={a.user.linkedinUrl}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  {a.user.college} · Applied{' '}
                  {dateFmt.format(new Date(a.createdAt))}
                </p>
              </div>
              <Badge tone={statusTone(a.status)}>{a.status}</Badge>
            </div>

            <p className="mt-2 text-sm text-slate-700">{a.message}</p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <a
                href={a.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                <span>Portfolio</span>
              </a>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={pending || roleFull || a.status === 'ACCEPTED'}
                  onClick={() => decide(a.id, 'ACCEPT')}
                >
                  Accept
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pending || a.status === 'WAITLISTED'}
                  onClick={() => decide(a.id, 'WAITLIST')}
                >
                  Waitlist
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={pending || a.status === 'REJECTED'}
                  onClick={() => decide(a.id, 'REJECT')}
                >
                  Reject
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReviewQueue({
  pitches,
}: {
  pitches: WorkspaceData['reviewPitches'];
}) {
  if (pitches.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-slate-600">
          No applicants waiting. Share your pitch link.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pitches.map((p) => (
        <section
          key={p.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              <Link href={`/pitch/${p.id}`} className="hover:underline">
                {p.title}
              </Link>
            </h2>
            <Badge tone={statusTone(p.status)}>{p.status}</Badge>
          </div>
          <div className="space-y-4">
            {p.roles.map((r) => (
              <RoleReviewGroup key={r.id} role={r} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
