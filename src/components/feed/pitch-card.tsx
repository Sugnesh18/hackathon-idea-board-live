import { MessageSquare } from 'lucide-react';
import { Badge, statusTone } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { UserMeta } from '@/components/ui/user-meta';
import { VtLink } from '@/components/ui/vt-link';
import { MotionPitchCard } from '@/components/feed/motion-card';
import { UpvoteButton } from '@/components/feed/upvote-button';
import type { PitchCardData } from '@/lib/queries';

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function PitchCard({
  pitch,
  signedIn,
  index = 0,
}: {
  pitch: PitchCardData;
  signedIn: boolean;
  index?: number;
}) {
  const totalSlots = pitch.roles.reduce((acc, r) => acc + r.totalSlots, 0);
  const filledSlots = pitch.roles.reduce((acc, r) => acc + r.filledSlots, 0);
  const visibleTags = pitch.tags.slice(0, 4);
  const extraTags = Math.max(0, pitch.tags.length - 4);
  const visibleRoles = pitch.roles.slice(0, 3);

  return (
    <MotionPitchCard index={index}>
      <article className="relative flex h-full min-h-[260px] flex-col justify-between rounded-xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm transition-colors hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/85 dark:hover:border-slate-700">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="indigo">{pitch.track}</Badge>
              <Badge tone={statusTone(pitch.status)}>{pitch.status}</Badge>
            </div>
            <time
              dateTime={pitch.createdAt}
              className="text-xs text-slate-500 dark:text-slate-400"
            >
              {dateFmt.format(new Date(pitch.createdAt))}
            </time>
          </div>

          <h2 className="mt-2.5 text-base font-semibold text-slate-900 line-clamp-2 dark:text-slate-50">
            <VtLink
              href={`/pitch/${pitch.id}`}
              className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {pitch.title}
            </VtLink>
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {pitch.hackathonName}
          </p>
          <p className="mt-2 text-sm text-slate-600 line-clamp-3 dark:text-slate-300">
            {pitch.summary}
          </p>

          {visibleTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {visibleTags.map((t) => (
                <span
                  key={t}
                  className="rounded border border-slate-200/70 bg-slate-100/80 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300"
                >
                  {t}
                </span>
              ))}
              {extraTags > 0 && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  +{extraTags}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4">
          <ProgressBar
            value={filledSlots}
            max={totalSlots}
            label="Team slots filled"
          />

          <div className="mt-2 flex flex-wrap gap-1.5">
            {visibleRoles.map((r) => (
              <span
                key={r.id}
                className={`rounded border px-2 py-0.5 text-xs ${
                  r.status === 'FULL'
                    ? 'border-slate-200/80 bg-slate-50/80 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500'
                    : 'border-slate-200/80 bg-slate-50/80 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300'
                }`}
              >
                {r.title} {r.filledSlots}/{r.totalSlots}
              </span>
            ))}
          </div>

          <div className="relative z-10 mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                  {pitch.author.name}
                </p>
                <UserMeta
                  name={pitch.author.name}
                  department={pitch.author.department}
                  year={pitch.author.year}
                  linkedinUrl={pitch.author.linkedinUrl}
                />
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {pitch.author.college}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"
                aria-label={`${pitch.commentCount} comments`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                <span className="tabular-nums">{pitch.commentCount}</span>
              </span>
              <UpvoteButton
                key={`${pitch.id}-${pitch.upvoteCount}-${pitch.viewerHasUpvoted}`}
                pitchId={pitch.id}
                initialUpvoted={pitch.viewerHasUpvoted}
                initialCount={pitch.upvoteCount}
                signedIn={signedIn}
              />
            </div>
          </div>
        </div>
      </article>
    </MotionPitchCard>
  );
}
