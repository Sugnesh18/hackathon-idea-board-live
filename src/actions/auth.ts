'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { USER_COOKIE } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { registerSchema, signInSchema } from '@/lib/validation';
import { ok, toFailure, AppError, type ActionResult } from '@/lib/result';

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
  secure: process.env.NODE_ENV === 'production',
};

export async function signIn(
  input: unknown
): Promise<ActionResult<{ userId: string }>> {
  try {
    const { email, password } = signInSchema.parse(input);
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      throw new AppError('Invalid college email or password.');
    }
    (await cookies()).set(USER_COOKIE, user.id, COOKIE_OPTS);
    revalidatePath('/', 'layout');
    return ok({ userId: user.id });
  } catch (e) {
    return toFailure(e);
  }
}

export async function registerUser(
  input: unknown
): Promise<ActionResult<{ userId: string }>> {
  try {
    const v = registerSchema.parse(input);
    const existing = await prisma.user.findUnique({
      where: { email: v.email },
      select: { id: true },
    });
    if (existing) {
      throw new AppError('An account with this email already exists.');
    }
    const user = await prisma.user.create({
      data: {
        name: v.name,
        email: v.email,
        college: v.college,
        department: v.department,
        year: v.year,
        linkedinUrl: v.linkedinUrl,
        githubUrl: v.githubUrl,
        passwordHash: hashPassword(v.password),
      },
      select: { id: true },
    });
    (await cookies()).set(USER_COOKIE, user.id, COOKIE_OPTS);
    revalidatePath('/', 'layout');
    return ok({ userId: user.id });
  } catch (e) {
    return toFailure(e);
  }
}

export async function signOut(): Promise<ActionResult> {
  try {
    (await cookies()).delete(USER_COOKIE);
    revalidatePath('/', 'layout');
    return ok();
  } catch (e) {
    return toFailure(e);
  }
}
