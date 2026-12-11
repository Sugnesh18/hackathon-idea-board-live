import 'server-only';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { insensitive } from '@/lib/db-mode';
import { decodeTags, tagFilter } from '@/lib/tags';
import { PAGE_SIZE } from '@/lib/constants';
import type { FeedParams } from '@/lib/validation';

export const pitchCardSelect = (viewerId?: string) =>
  ({
    id: true,
    title: true,
    hackathonName: true,
    track: true,
    techStack: true,
    status: true,
    upvoteCount: true,
    commentCount: true,
    createdAt: true,
    problemStatement: true,
    author: {
      select: {
        id: true,
        name: true,
        college: true,
        department: true,
        year: true,
        linkedinUrl: true,
      },
    },
    roles: {
      select: {
        id: true,
        title: true,
        totalSlots: true,
        filledSlots: true,
        status: true,
      },
      orderBy: { createdAt: 'asc' as const },
    },
    upvotes: viewerId
      ? { where: { userId: viewerId }, select: { id: true }, take: 1 }
      : false,
  }) satisfies Prisma.PitchSelect;

type Row = Prisma.PitchGetPayload<{
  select: ReturnType<typeof pitchCardSelect>;
}>;

export type PitchCardData = {
  id: string;
  title: string;
  hackathonName: string;
  track: string;
  tags: string[];
  status: string;
  upvoteCount: number;
  commentCount: number;
  createdAt: string;
  summary: string;
  author: {
    id: string;
    name: string;
    college: string;
    department: string | null;
    year: string | null;
    linkedinUrl: string | null;
  };
  roles: {
    id: string;
    title: string;
    totalSlots: number;
    filledSlots: number;
    status: string;
  }[];
  viewerHasUpvoted: boolean;
};

export const toCardData = (r: Row): PitchCardData => ({
  id: r.id,
  title: r.title,
  hackathonName: r.hackathonName,
  track: r.track,
  tags: decodeTags(r.techStack),
  status: r.status,
  upvoteCount: r.upvoteCount,
  commentCount: r.commentCount,
  createdAt: r.createdAt.toISOString(),
  summary: r.problemStatement.slice(0, 180),
  author: r.author,
  roles: r.roles,
  viewerHasUpvoted: Array.isArray(r.upvotes) && r.upvotes.length > 0,
});

function buildWhere(p: FeedParams): Prisma.PitchWhereInput {
  const and: Prisma.PitchWhereInput[] = [];
  const needsTeammates = p.sort === 'needs-teammates' || p.onlyOpen;
  and.push(
    needsTeammates
      ? { status: 'OPEN', roles: { some: { status: 'OPEN' } } }
      : { status: { in: ['OPEN', 'FULL'] } }
  );
  if (p.q) {
    and.push({
      OR: [
        { title: { contains: p.q, ...insensitive } },
        { hackathonName: { contains: p.q, ...insensitive } },
        { problemStatement: { contains: p.q, ...insensitive } },
      ],
    });
  }
  if (p.track) and.push({ track: p.track });
  for (const t of (p.tags ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)) {
    and.push({ techStack: { contains: tagFilter(t) } });
  }
  if (p.role) {
    and.push({
      roles: {
        some: { title: { contains: p.role, ...insensitive }, status: 'OPEN' },
      },
    });
  }
  return { AND: and };
}

function buildOrderBy(
  sort: FeedParams['sort']
): Prisma.PitchOrderByWithRelationInput[] {
  if (sort === 'newest' || sort === 'needs-teammates') {
    return [{ createdAt: 'desc' }, { id: 'desc' }];
  }
  return [{ upvoteCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }];
}

export async function getPitchFeed(params: FeedParams, viewerId?: string) {
  const rows = await prisma.pitch.findMany({
    where: buildWhere(params),
    orderBy: buildOrderBy(params.sort),
    take: PAGE_SIZE + 1,
    ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
    select: pitchCardSelect(viewerId),
  });
  const hasMore = rows.length > PAGE_SIZE;
  const page = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  return {
    items: page.map(toCardData),
    nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
  };
}

export async function getPitchDetail(id: string, viewerId?: string) {
  const row = await prisma.pitch.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      hackathonName: true,
      track: true,
      problemStatement: true,
      proposedSolution: true,
      techStack: true,
      demoUrl: true,
      repoUrl: true,
      status: true,
      upvoteCount: true,
      commentCount: true,
      createdAt: true,
      authorId: true,
      author: {
        select: {
          id: true,
          name: true,
          college: true,
          department: true,
          year: true,
          linkedinUrl: true,
        },
      },
      roles: {
        select: {
          id: true,
          title: true,
          description: true,
          totalSlots: true,
          filledSlots: true,
          status: true,
          applications: viewerId
            ? {
                where: { userId: viewerId },
                select: { id: true, status: true },
                take: 1,
              }
            : false,
        },
        orderBy: { createdAt: 'asc' },
      },
      upvotes: viewerId
        ? { where: { userId: viewerId }, select: { id: true }, take: 1 }
        : false,
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          body: true,
          createdAt: true,
          authorId: true,
          author: {
      select: {
        id: true,
        name: true,
        college: true,
        department: true,
        year: true,
        linkedinUrl: true,
      },
    },
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              body: true,
              createdAt: true,
              authorId: true,
              author: {
      select: {
        id: true,
        name: true,
        college: true,
        department: true,
        year: true,
        linkedinUrl: true,
      },
    },
            },
          },
        },
      },
    },
  });
  if (!row) return null;
  return {
    ...row,
    tags: decodeTags(row.techStack),
    createdAt: row.createdAt.toISOString(),
    viewerHasUpvoted: Array.isArray(row.upvotes) && row.upvotes.length > 0,
    roles: row.roles.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      totalSlots: r.totalSlots,
      filledSlots: r.filledSlots,
      status: r.status,
      viewerApplication:
        Array.isArray(r.applications) && r.applications[0]
          ? r.applications[0]
          : null,
    })),
    comments: row.comments.map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      authorId: c.authorId,
      author: c.author,
      replies: c.replies.map((rep) => ({
        id: rep.id,
        body: rep.body,
        createdAt: rep.createdAt.toISOString(),
        authorId: rep.authorId,
        author: rep.author,
      })),
    })),
  };
}
