import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/result';

export const USER_COOKIE = 'hb_user_id';

export const getCurrentUser = cache(async () => {
  const id = (await cookies()).get(USER_COOKIE)?.value;
  if (!id) return null;
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      college: true,
      department: true,
      year: true,
      linkedinUrl: true,
    },
  });
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new AppError('Please sign in to continue.');
  }
  return user;
}
