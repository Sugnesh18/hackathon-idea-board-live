import 'server-only';
import { prisma } from '@/lib/prisma';

export async function getWorkspaceData(userId: string) {
  const [myPitches, reviewPitches, myApplications] = await Promise.all([
    prisma.pitch.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        hackathonName: true,
        track: true,
        status: true,
        upvoteCount: true,
        createdAt: true,
        roles: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            title: true,
            totalSlots: true,
            filledSlots: true,
            status: true,
            _count: {
              select: {
                applications: { where: { status: 'PENDING' } },
              },
            },
          },
        },
        _count: {
          select: {
            applications: { where: { status: 'PENDING' } },
          },
        },
      },
    }),
    prisma.pitch.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        roles: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            title: true,
            totalSlots: true,
            filledSlots: true,
            status: true,
            applications: {
              where: { status: { not: 'WITHDRAWN' } },
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                message: true,
                portfolioUrl: true,
                status: true,
                createdAt: true,
                user: {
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
    }),
    prisma.application.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        status: true,
        createdAt: true,
        pitch: { select: { id: true, title: true, status: true } },
        roleSlot: { select: { id: true, title: true } },
      },
    }),
  ]);

  const pendingCount = myPitches.reduce(
    (acc, p) => acc + p._count.applications,
    0
  );

  return {
    pendingCount,
    myPitches: myPitches.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      pendingCount: p._count.applications,
    })),
    reviewPitches: reviewPitches
      .map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        roles: p.roles
          .filter((r) => r.applications.length > 0)
          .map((r) => ({
            id: r.id,
            title: r.title,
            totalSlots: r.totalSlots,
            filledSlots: r.filledSlots,
            status: r.status,
            applications: r.applications.map((a) => ({
              id: a.id,
              message: a.message,
              portfolioUrl: a.portfolioUrl,
              status: a.status,
              createdAt: a.createdAt.toISOString(),
              user: a.user,
            })),
          })),
      }))
      .filter((p) => p.roles.length > 0),
    myApplications: myApplications.map((a) => ({
      id: a.id,
      status: a.status,
      createdAt: a.createdAt.toISOString(),
      pitch: a.pitch,
      roleSlot: a.roleSlot,
    })),
  };
}

export type WorkspaceData = Awaited<ReturnType<typeof getWorkspaceData>>;
