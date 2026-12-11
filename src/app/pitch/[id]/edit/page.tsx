import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getPitchDetail } from '@/lib/queries';
import { TRACKS, type Track } from '@/lib/constants';
import { PitchForm } from '@/components/pitch/pitch-form';

export default async function EditPitchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const pitch = await getPitchDetail(id, user?.id);
  if (!pitch) notFound();

  const validTrack = TRACKS.includes(pitch.track as Track)
    ? (pitch.track as Track)
    : TRACKS[0];

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Edit Pitch</h1>
        <Link
          href={`/pitch/${pitch.id}`}
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to pitch
        </Link>
      </div>
      {!user || user.id !== pitch.authorId ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-600">
            Only the pitch author can edit this pitch.
          </p>
        </div>
      ) : (
        <PitchForm
          mode="edit"
          initial={{
            pitchId: pitch.id,
            title: pitch.title,
            hackathonName: pitch.hackathonName,
            track: validTrack,
            problemStatement: pitch.problemStatement,
            techStack: pitch.tags,
            demoUrl: pitch.demoUrl ?? '',
            repoUrl: pitch.repoUrl ?? '',
            roles: pitch.roles.map((r) => ({
              key: r.id,
              id: r.id,
              title: r.title,
              description: r.description ?? '',
              totalSlots: r.totalSlots,
              filledSlots: r.filledSlots,
            })),
          }}
        />
      )}
    </main>
  );
}
