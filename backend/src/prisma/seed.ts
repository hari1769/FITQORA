import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { UserRole } from '../generated/prisma/enums.js';

export interface SeedAdminClient {
  user: {
    findUnique: (args: {
      where: { email: string };
      select: { id: true; role: true };
    }) => Promise<{ id: string; role: UserRole | null } | null>;
    create: (args: {
      data: {
        name: string;
        email: string;
        password: string;
        role: UserRole;
      };
      select: { id: true; role: true };
    }) => Promise<{ id: string; role: UserRole | null }>;
  };
}

export interface SeedAdminEnv {
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
}

export type SeedAdminResult =
  | { status: 'created'; userId: string }
  | { status: 'skipped'; userId: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 10;

export async function seedAdmin(
  client: SeedAdminClient,
  env: SeedAdminEnv = process.env,
): Promise<SeedAdminResult> {
  const email = env.ADMIN_EMAIL?.trim() ?? '';
  const password = env.ADMIN_PASSWORD ?? '';

  if (!email || !password.trim()) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.',
    );
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }

  if (password.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters.');
  }

  const existing = await client.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });

  if (existing) {
    if (existing.role === UserRole.ADMIN) {
      return { status: 'skipped', userId: existing.id };
    }
    throw new Error(
      'Refusing to seed admin: ADMIN_EMAIL belongs to an existing non-admin user.',
    );
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const created = await client.user.create({
    data: {
      name: 'FITQORA Admin',
      email,
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
    select: { id: true, role: true },
  });

  return { status: 'created', userId: created.id };
}

export async function runSeed(): Promise<void> {
  try {
    const dotenv = await import('dotenv');
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const candidateEnv = path.resolve(currentDir, '../../.env');
    if (fs.existsSync(path.resolve(process.cwd(), '.env'))) {
      dotenv.config({ quiet: true });
    } else if (fs.existsSync(candidateEnv)) {
      dotenv.config({ path: candidateEnv, quiet: true });
    }
  } catch {
    // Ignore when dotenv is unavailable; host environment may supply variables directly.
  }

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required.');
  }

  const pool = new Pool({ connectionString });
  const prisma = new PrismaClient({
    adapter: new PrismaPg(pool),
  });

  try {
    await prisma.$connect();
    const result = await seedAdmin(prisma, process.env);
    if (result.status === 'created') {
      console.log('Admin account created.');
    } else {
      console.log('Admin account already exists; leaving unchanged.');
    }
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

function isDirectEntrypoint(): boolean {
  if (process.env.VITEST === 'true' || typeof process.argv[1] !== 'string') {
    return false;
  }
  try {
    const resolved = fs.realpathSync(path.resolve(process.argv[1]));
    const entryUrl = pathToFileURL(resolved).href;
    return (
      entryUrl === import.meta.url ||
      `${entryUrl}.js` === import.meta.url ||
      `${entryUrl}.ts` === import.meta.url
    );
  } catch {
    return false;
  }
}

if (isDirectEntrypoint()) {
  runSeed().catch((err: unknown) => {
    const message =
      err instanceof Error ? err.message : 'Admin seed failed unexpectedly.';
    console.error(message);
    process.exitCode = 1;
  });
}
