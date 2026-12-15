import argon2 from 'argon2';
import { isEmail } from 'class-validator';
import { withDatabase } from './database.js';

// Creates the owner account, or resets its password, from ADMIN_EMAIL and ADMIN_PASSWORD.
await withDatabase(async (prisma) => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Administrator';
  if (!email || !isEmail(email)) throw new Error('Set ADMIN_EMAIL to a valid email address.');
  if (!password || password.length < 12) throw new Error('Set ADMIN_PASSWORD to at least 12 characters.');

  const passwordHash = await argon2.hash(password);
  const user = await prisma.adminUser.upsert({
    where: { email },
    create: { email, name, passwordHash },
    update: { passwordHash },
  });
  await prisma.refreshToken.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  console.log(`Admin account ready: ${email}`);
});
