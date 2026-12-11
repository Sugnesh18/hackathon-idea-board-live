import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getPitchDetail } from '@/lib/queries';
import { Badge, statusTone } from '@/components/ui/badge';
import { UserMeta } from '@/components/ui/user-meta';
import { UpvoteButton } from '@/components/feed/upvote-button';
import { OwnerActions } from '@/components/pitch/owner-actions';
import { RoleList } from '@/components/pitch/role-list';
import { CommentThread } from '@/components/pitch/comment-thread';

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export default async function PitchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const pitch = await getPitchDetail(id, user?.id);
  if (!pitch) notFound();

  const isAuthor = !!user && user.id === pitch.authorId;

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400"
        >
          ← Back to feed
        </Link>
        {isAuthor && <OwnerActions pitchId={pitch.id} status={pitch.status} />}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/85">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="indigo">{pitch.track}</Badge>
                  <Badge tone={statusTone(pitch.status)}>{pitch.status}</Badge>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {dateFmt.format(new Date(pitch.createdAt))}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {pitch.title}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <span>
                    {pitch.hackathonName} · Posted by{' '}
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {pitch.author.name}
                    </span>{' '}
                    ({pitch.author.college})
                  </span>
                  <UserMeta
                    name={pitch.author.name}
                    department={pitch.author.department}
                    year={pitch.author.year}
                    linkedinUrl={pitch.author.linkedinUrl}
                  />
                </div>
              </div>
              <UpvoteButton
                key={`${pitch.id}-${pitch.upvoteCount}-${pitch.viewerHasUpvoted}`}
                pitchId={pitch.id}
                initialUpvoted={pitch.viewerHasUpvoted}
                initialCount={pitch.upvoteCount}
                signedIn={!!user}
              />
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Problem Statement
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {pitch.problemStatement}
                </p>
              </div>
              {pitch.proposedSolution && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Proposed Solution
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {pitch.proposedSolution}
                  </p>
                </div>
              )}
              {pitch.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {pitch.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {(pitch.demoUrl || pitch.repoUrl) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {pitch.demoUrl && (
                    <a
                      href={pitch.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      <span>Demo</span>
                    </a>
                  )}
                  {pitch.repoUrl && (
                    <a
                      href={pitch.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      <span>Repository</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>

          <CommentThread
            pitchId={pitch.id}
            pitchAuthorId={pitch.authorId}
            initialComments={pitch.comments}
            initialCount={pitch.commentCount}
            currentUser={
              user
                ? { id: user.id, name: user.name, college: user.college }
                : null
            }
          />
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <RoleList
            roles={pitch.roles}
            pitchStatus={pitch.status}
            isAuthor={isAuthor}
            signedIn={!!user}
          />
        </aside>
      </div>
    </main>
  );
}
