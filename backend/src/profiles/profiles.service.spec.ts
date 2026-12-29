import {
  BadRequestException,
  ForbiddenException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertBrandProfileDto } from './dto/upsert-brand-profile.dto.js';
import { UpsertTrainerProfileDto } from './dto/upsert-trainer-profile.dto.js';
import { ProfilesService } from './profiles.service.js';

describe('ProfilesService', () => {
  let service: ProfilesService;
  let prisma: {
    trainerProfile: {
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
    brandProfile: {
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      trainerProfile: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
      brandProfile: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ProfilesService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ProfilesService>(ProfilesService);
  });

  it('saves trainer profile for a TRAINER user', async () => {
    const saved = {
      id: 'trn-1',
      userId: 'u1',
      fullName: 'Coach Priya',
      email: 'priya@fitqora.in',
      phone: '+91 9876543210',
      specialization: 'Strength & Conditioning',
      hourlyRateInr: 1500,
      bio: '',
      verificationStatus: 'pending',
    };
    prisma.trainerProfile.upsert.mockResolvedValue(saved);

    await expect(
      service.upsertTrainerProfile('u1', UserRole.TRAINER, {
        fullName: 'Coach Priya',
        email: 'priya@fitqora.in',
        phone: '+91 9876543210',
        specialization: 'Strength & Conditioning',
        hourlyRateInr: 1500,
      }),
    ).resolves.toEqual({ profile: saved });
  });

  it('rejects trainer profile save when user role is not TRAINER', async () => {
    await expect(
      service.upsertTrainerProfile('u1', UserRole.TRAINEE, {
        fullName: 'Coach Priya',
        email: 'priya@fitqora.in',
        phone: '+91 9876543210',
        specialization: 'Strength',
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.trainerProfile.upsert).not.toHaveBeenCalled();
  });

  it('saves brand profile for a BRAND user', async () => {
    const saved = {
      id: 'brd-1',
      userId: 'u2',
      businessName: 'Apex Gear',
      businessEmail: 'sales@apex.in',
      phone: '9876543210',
      category: 'Fitness Gear',
      verificationStatus: 'pending',
    };
    prisma.brandProfile.upsert.mockResolvedValue(saved);

    await expect(
      service.upsertBrandProfile('u2', UserRole.BRAND, {
        businessName: 'Apex Gear',
        businessEmail: 'sales@apex.in',
        phone: '9876543210',
        category: 'Fitness Gear',
      }),
    ).resolves.toEqual({ profile: saved });
  });

  it('rejects brand profile save when user role is not BRAND', async () => {
    await expect(
      service.upsertBrandProfile('u2', UserRole.TRAINER, {
        businessName: 'Apex Gear',
        businessEmail: 'sales@apex.in',
        phone: '9876543210',
        category: 'Fitness Gear',
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.brandProfile.upsert).not.toHaveBeenCalled();
  });

  it('validates trainer and brand profile DTOs', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });

    await expect(
      pipe.transform(
        {
          fullName: 'Coach',
          email: 'coach@example.com',
          phone: '123',
          specialization: 'Strength',
        },
        { type: 'body', metatype: UpsertTrainerProfileDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        {
          businessName: '',
          businessEmail: 'brand@example.com',
          phone: '9876543210',
          category: 'Gear',
        },
        { type: 'body', metatype: UpsertBrandProfileDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
