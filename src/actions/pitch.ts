'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { encodeTags } from '@/lib/tags';
import { syncStatuses } from '@/lib/slots';
import {
  pitchInputSchema,
  updatePitchSchema,
  pitchIdSchema,
} from '@/lib/validation';
import { ok, toFailure, AppError, type ActionResult } from '@/lib/result';

export async function createPitch(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const v = pitchInputSchema.parse(input);
    const pitch = await prisma.pitch.create({
      data: {
        title: v.title,
        hackathonName: v.hackathonName,
        track: v.track,
        problemStatement: v.problemStatement,
        proposedSolution: v.proposedSolution ?? null,
        techStack: encodeTags(v.techStack),
        demoUrl: v.demoUrl,
        repoUrl: v.repoUrl,
        authorId: user.id,
        roles: {
          create: v.roles.map((r) => ({
            title: r.title,
            description: r.description,
            totalSlots: r.totalSlots,
          })),
        },
      },
      select: { id: true },
    });
    revalidatePath('/');
    revalidatePath('/workspace');
    return ok({ id: pitch.id });
  } catch (e) {
    return toFailure(e);
  }
}

export async function updatePitch(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const v = updatePitchSchema.parse(input);
    await prisma.$transaction(async (tx) => {
      const pitch = await tx.pitch.findUnique({
        where: { id: v.pitchId },
        include: { roles: { select: { id: true, filledSlots: true } } },
      });
      if (!pitch) throw new AppError('Pitch not found.');
      if (pitch.authorId !== user.id) {
        throw new AppError('Only the pitch owner can edit this pitch.');
      }

      await tx.pitch.update({
        where: { id: pitch.id },
        data: {
          title: v.title,
          hackathonName: v.hackathonName,
          track: v.track,
          problemStatement: v.problemStatement,
          proposedSolution: v.proposedSolution ?? null,
          techStack: encodeTags(v.techStack),
          demoUrl: v.demoUrl ?? null,
          repoUrl: v.repoUrl ?? null,
        },
      });

      const keepIds = new Set(
        v.roles.filter((r) => r.id).map((r) => r.id as string)
      );
      for (const existing of pitch.roles) {
        if (!keepIds.has(existing.id)) {
          if (existing.filledSlots > 0) {
            throw new AppError(
              'You cannot remove a role that already has accepted members.'
            );
          }
          await tx.roleSlot.delete({ where: { id: existing.id } });
        }
      }
      for (const r of v.roles) {
        if (r.id) {
          const current = pitch.roles.find((x) => x.id === r.id);
          if (!current) {
            throw new AppError('A role in the form does not belong to this pitch.');
          }
          if (r.totalSlots < current.filledSlots) {
            throw new AppError(
              `'${r.title}' already has ${current.filledSlots} accepted members; slots cannot go lower.`
            );
          }
          await tx.roleSlot.update({
            where: { id: r.id },
            data: {
              title: r.title,
              description: r.description ?? null,
              totalSlots: r.totalSlots,
            },
          });
        } else {
          await tx.roleSlot.create({
            data: {
              pitchId: pitch.id,
              title: r.title,
              description: r.description,
              totalSlots: r.totalSlots,
            },
          });
        }
      }
      await syncStatuses(tx, pitch.id);
    });
    revalidatePath('/');
    revalidatePath(`/pitch/${v.pitchId}`);
    revalidatePath('/workspace');
    return ok({ id: v.pitchId });
  } catch (e) {
    return toFailure(e);
  }
}

export async function deletePitch(input: {
  pitchId: string;
}): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { pitchId } = pitchIdSchema.parse(input);
    const pitch = await prisma.pitch.findUnique({
      where: { id: pitchId },
      select: { authorId: true },
    });
    if (!pitch) return ok(); // idempotent
    if (pitch.authorId !== user.id) {
      throw new AppError('Only the pitch owner can delete this pitch.');
    }
    await prisma.pitch.delete({ where: { id: pitchId } });
    revalidatePath('/');
    revalidatePath('/workspace');
    return ok();
  } catch (e) {
    return toFailure(e);
  }
}

/** Manual close / reopen. Reopen recomputes OPEN vs FULL from slot counts. */
export async function setPitchClosed(input: {
  pitchId: string;
  closed: boolean;
}): Promise<ActionResult<{ status: string }>> {
  try {
    const user = await requireUser();
    const { pitchId, closed } = z
      .object({ pitchId: z.string().min(1), closed: z.boolean() })
      .parse(input);
    const status = await prisma.$transaction(async (tx) => {
      const pitch = await tx.pitch.findUnique({
        where: { id: pitchId },
        select: { authorId: true },
      });
      if (!pitch) throw new AppError('Pitch not found.');
      if (pitch.authorId !== user.id) {
        throw new AppError('Only the pitch owner can do that.');
      }
      await tx.pitch.update({
        where: { id: pitchId },
        data: { status: closed ? 'CLOSED' : 'OPEN' },
      });
      if (!closed) await syncStatuses(tx, pitchId);
      return (
        await tx.pitch.findUniqueOrThrow({
          where: { id: pitchId },
          select: { status: true },
        })
      ).status;
    });
    revalidatePath('/');
    revalidatePath(`/pitch/${pitchId}`);
    revalidatePath('/workspace');
    return ok({ status });
  } catch (e) {
    return toFailure(e);
  }
}
