import { Test, TestingModule } from '@nestjs/testing';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UserRole } from '../generated/prisma/enums.js';
import { ProfilesController } from './profiles.controller.js';
import { ProfilesService } from './profiles.service.js';

describe('ProfilesController', () => {
  let controller: ProfilesController;
  let profilesService: {
    getMyTrainerProfile: ReturnType<typeof vi.fn>;
    upsertTrainerProfile: ReturnType<typeof vi.fn>;
    getMyBrandProfile: ReturnType<typeof vi.fn>;
    upsertBrandProfile: ReturnType<typeof vi.fn>;
  };

  const mockReq = {
    user: {
      id: 'u1',
      name: 'User',
      email: 'user@example.com',
      role: UserRole.TRAINER,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  } as Parameters<ProfilesController['getMyTrainerProfile']>[0];

  beforeEach(async () => {
    profilesService = {
      getMyTrainerProfile: vi.fn(),
      upsertTrainerProfile: vi.fn(),
      getMyBrandProfile: vi.fn(),
      upsertBrandProfile: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfilesController],
      providers: [{ provide: ProfilesService, useValue: profilesService }],
    }).compile();

    controller = module.get<ProfilesController>(ProfilesController);
  });

  it('is protected by JwtAuthGuard', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, ProfilesController) as
      | unknown[]
      | undefined;
    expect(guards).toContain(JwtAuthGuard);
  });

  it('delegates trainer and brand profile calls', async () => {
    profilesService.getMyTrainerProfile.mockResolvedValue({ profile: null });
    await expect(controller.getMyTrainerProfile(mockReq)).resolves.toEqual({
      profile: null,
    });

    const trainerDto = {
      fullName: 'Coach',
      email: 'coach@example.com',
      phone: '9876543210',
      specialization: 'Strength',
    };
    profilesService.upsertTrainerProfile.mockResolvedValue({
      profile: trainerDto,
    });
    await expect(
      controller.upsertTrainerProfile(mockReq, trainerDto),
    ).resolves.toEqual({ profile: trainerDto });

    profilesService.getMyBrandProfile.mockResolvedValue({ profile: null });
    await expect(controller.getMyBrandProfile(mockReq)).resolves.toEqual({
      profile: null,
    });
  });
});
