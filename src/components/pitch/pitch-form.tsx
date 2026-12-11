'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createPitch, updatePitch } from '@/actions/pitch';
import { TRACKS, type Track } from '@/lib/constants';
import { pitchInputSchema } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { RoleBuilder, type RoleDraft } from '@/components/pitch/role-builder';
import { TagInput } from '@/components/pitch/tag-input';

export type PitchFormInitial = {
  pitchId: string;
  title: string;
  hackathonName: string;
  track: Track;
  problemStatement: string;
  techStack: string[];
  demoUrl: string;
  repoUrl: string;
  roles: RoleDraft[];
};

export function PitchForm({
  mode,
  initial,
}: {
  mode: 'create' | 'edit';
  initial?: PitchFormInitial;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [hackathonName, setHackathonName] = useState(
    initial?.hackathonName ?? ''
  );
  const [track, setTrack] = useState<Track>(initial?.track ?? TRACKS[0]);
  const [problemStatement, setProblemStatement] = useState(
    initial?.problemStatement ?? ''
  );
  const [tags, setTags] = useState<string[]>(initial?.techStack ?? []);
  const [demoUrl, setDemoUrl] = useState(initial?.demoUrl ?? '');
  const [repoUrl, setRepoUrl] = useState(initial?.repoUrl ?? '');
  const [roles, setRoles] = useState<RoleDraft[]>(
    initial?.roles ?? [
      {
        key: 'initial-role-1',
        title: '',
        description: '',
        totalSlots: 1,
        filledSlots: 0,
      },
    ]
  );

  const [banner, setBanner] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    setFieldErrors({});

    const payload = {
      title,
      hackathonName,
      track,
      problemStatement,
      techStack: tags,
      demoUrl,
      repoUrl,
      roles: roles.map((r) => ({
        ...(r.id ? { id: r.id } : {}),
        title: r.title,
        description: r.description || undefined,
        totalSlots: r.totalSlots,
      })),
    };

    const parsed = pitchInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      setBanner('Please fix the highlighted fields.');
      return;
    }

    startTransition(async () => {
      const res =
        mode === 'edit' && initial
          ? await updatePitch({ ...parsed.data, pitchId: initial.pitchId })
          : await createPitch(parsed.data);
      if (res.success && res.data) {
        router.push(`/pitch/${res.data.id}`);
        router.refresh();
        return;
      }
      if (!res.success) {
        setBanner(res.error);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      }
    });
  }

  const err = (k: string) => fieldErrors[k]?.[0];

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {banner && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
        >
          {banner}
        </div>
      )}

      <div>
        <label htmlFor="pitch-title" className="block text-sm font-medium text-slate-800">
          Pitch Title
        </label>
        <input
          id="pitch-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!err('title')}
          aria-describedby={err('title') ? 'err-title' : undefined}
          placeholder="e.g. AgroSense: LoRa Soil-Moisture Network"
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        {err('title') && (
          <p id="err-title" className="mt-1 text-xs text-rose-600">
            {err('title')}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pitch-hackathon" className="block text-sm font-medium text-slate-800">
            Hackathon Name
          </label>
          <input
            id="pitch-hackathon"
            type="text"
            value={hackathonName}
            onChange={(e) => setHackathonName(e.target.value)}
            aria-invalid={!!err('hackathonName')}
            aria-describedby={err('hackathonName') ? 'err-hackathon' : undefined}
            placeholder="e.g. Smart India Hackathon 2026"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          {err('hackathonName') && (
            <p id="err-hackathon" className="mt-1 text-xs text-rose-600">
              {err('hackathonName')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="pitch-track" className="block text-sm font-medium text-slate-800">
            Track
          </label>
          <select
            id="pitch-track"
            value={track}
            onChange={(e) => setTrack(e.target.value as Track)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {TRACKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="pitch-problem" className="block text-sm font-medium text-slate-800">
            Problem Statement
          </label>
          <span className="text-xs text-slate-500">
            {problemStatement.trim().length}/1500
          </span>
        </div>
        <textarea
          id="pitch-problem"
          rows={3}
          value={problemStatement}
          onChange={(e) => setProblemStatement(e.target.value)}
          aria-invalid={!!err('problemStatement')}
          aria-describedby={err('problemStatement') ? 'err-problem' : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        {err('problemStatement') && (
          <p id="err-problem" className="mt-1 text-xs text-rose-600">
            {err('problemStatement')}
          </p>
        )}
      </div>

      <TagInput tags={tags} onChange={setTags} error={err('techStack')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pitch-demo" className="block text-sm font-medium text-slate-800">
            Demo URL (optional)
          </label>
          <input
            id="pitch-demo"
            type="url"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            placeholder="https://..."
            aria-invalid={!!err('demoUrl')}
            aria-describedby={err('demoUrl') ? 'err-demo' : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          {err('demoUrl') && (
            <p id="err-demo" className="mt-1 text-xs text-rose-600">
              {err('demoUrl')}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="pitch-repo" className="block text-sm font-medium text-slate-800">
            Repository URL (optional)
          </label>
          <input
            id="pitch-repo"
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/..."
            aria-invalid={!!err('repoUrl')}
            aria-describedby={err('repoUrl') ? 'err-repo' : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          {err('repoUrl') && (
            <p id="err-repo" className="mt-1 text-xs text-rose-600">
              {err('repoUrl')}
            </p>
          )}
        </div>
      </div>

      <RoleBuilder
        roles={roles}
        onChange={setRoles}
        errors={fieldErrors['roles']}
      />

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
        <Button
          variant="secondary"
          onClick={() => router.back()}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending
            ? mode === 'edit'
              ? 'Saving…'
              : 'Publishing…'
            : mode === 'edit'
              ? 'Save Changes'
              : 'Publish Pitch'}
        </Button>
      </div>
    </form>
  );
}
