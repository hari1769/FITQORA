import * as bcrypt from 'bcrypt';
import { UserRole } from '../generated/prisma/enums.js';
import { seedAdmin, type SeedAdminClient } from './seed.js';

describe('seedAdmin', () => {
  let client: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    client = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
  });

  it('creates an ADMIN user with bcrypt-hashed password when none exists', async () => {
    client.user.findUnique.mockResolvedValue(null);
    client.user.create.mockResolvedValue({
      id: 'admin-1',
      role: UserRole.ADMIN,
    });

    const result = await seedAdmin(client as unknown as SeedAdminClient, {
      ADMIN_EMAIL: '  admin-check@example.com  ',
      ADMIN_PASSWORD: 'test-only-password-123',
    });

    expect(result).toEqual({ status: 'created', userId: 'admin-1' });
    expect(client.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'admin-check@example.com' },
      select: { id: true, role: true },
    });

    const createCall = client.user.create.mock.calls[0][0] as {
      data: { name: string; email: string; password: string; role: UserRole };
    };
    expect(createCall.data.name).toBe('FITQORA Admin');
    expect(createCall.data.email).toBe('admin-check@example.com');
    expect(createCall.data.role).toBe(UserRole.ADMIN);
    expect(createCall.data.password).not.toBe('test-only-password-123');
    await expect(
      bcrypt.compare('test-only-password-123', createCall.data.password),
    ).resolves.toBe(true);
  });

  it('is idempotent and never overwrites an existing ADMIN user', async () => {
    client.user.findUnique.mockResolvedValue({
      id: 'admin-existing',
      role: UserRole.ADMIN,
    });

    const result = await seedAdmin(client as unknown as SeedAdminClient, {
      ADMIN_EMAIL: 'admin-check@example.com',
      ADMIN_PASSWORD: 'different-password-999',
    });

    expect(result).toEqual({ status: 'skipped', userId: 'admin-existing' });
    expect(client.user.create).not.toHaveBeenCalled();
  });

  it.each([
    UserRole.TRAINEE,
    UserRole.TRAINER,
    UserRole.BRAND,
    null,
  ])(
    'fails safely when ADMIN_EMAIL belongs to a non-admin user (role=%s)',
    async (existingRole) => {
      client.user.findUnique.mockResolvedValue({
        id: 'non-admin-1',
        role: existingRole,
      });

      await expect(
        seedAdmin(client as unknown as SeedAdminClient, {
          ADMIN_EMAIL: 'member@example.com',
          ADMIN_PASSWORD: 'test-only-password-123',
        }),
      ).rejects.toThrow(/non-admin/i);
      expect(client.user.create).not.toHaveBeenCalled();
    },
  );

  it('fails safely when ADMIN_EMAIL or ADMIN_PASSWORD is missing, invalid, or too short', async () => {
    await expect(
      seedAdmin(client as unknown as SeedAdminClient, {}),
    ).rejects.toThrow(/required/i);

    await expect(
      seedAdmin(client as unknown as SeedAdminClient, {
        ADMIN_EMAIL: 'not-an-email',
        ADMIN_PASSWORD: 'test-only-password-123',
      }),
    ).rejects.toThrow(/valid email/i);

    await expect(
      seedAdmin(client as unknown as SeedAdminClient, {
        ADMIN_EMAIL: 'admin-check@example.com',
        ADMIN_PASSWORD: '123',
      }),
    ).rejects.toThrow(/at least 6 characters/i);

    expect(client.user.findUnique).not.toHaveBeenCalled();
  });
});
