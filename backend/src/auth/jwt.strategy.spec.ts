import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtStrategy, SAFE_USER_SELECT } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn(),
      },
    };

    const configService = {
      getOrThrow: vi.fn().mockReturnValue('test-secret-only-for-unit-tests'),
    } as unknown as ConfigService;

    strategy = new JwtStrategy(
      configService,
      prisma as unknown as PrismaService,
    );
  });

  it('returns the safe user when the user exists', async () => {
    const safeUser = {
      id: 'u1',
      name: 'Alice',
      email: 'alice@example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    prisma.user.findUnique.mockResolvedValue(safeUser);

    await expect(
      strategy.validate({ sub: 'u1', email: 'alice@example.com' }),
    ).resolves.toEqual(safeUser);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'u1' },
      select: SAFE_USER_SELECT,
    });
  });

  it('throws UnauthorizedException (401) when token belongs to a deleted user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      strategy.validate({ sub: 'deleted-id', email: 'gone@example.com' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException (401) when sub is missing', async () => {
    await expect(
      strategy.validate({ email: 'alice@example.com' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});
