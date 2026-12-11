import { Linkedin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function UserMeta({
  name,
  department,
  year,
  linkedinUrl,
}: {
  name: string;
  department?: string | null;
  year?: string | null;
  linkedinUrl?: string | null;
}) {
  const deptYear = [department, year].filter(Boolean).join(' • ');

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {deptYear && <Badge tone="slate">{deptYear}</Badge>}
      {linkedinUrl && (
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} LinkedIn profile`}
          title="View LinkedIn profile"
          className="inline-flex items-center rounded border border-sky-200 bg-sky-50 p-0.5 text-sky-700 transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-sky-800/80 dark:bg-sky-950/70 dark:text-sky-300 dark:hover:bg-sky-900"
        >
          <Linkedin className="h-3 w-3" aria-hidden />
        </a>
      )}
    </div>
  );
}
