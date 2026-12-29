import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AssistantController } from './assistant.controller.js';
import { AssistantService } from './assistant.service.js';
import { AssistantChatDto } from './dto/assistant-chat.dto.js';

describe('AssistantController', () => {
  let controller: AssistantController;
  let assistantService: {
    chat: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    assistantService = {
      chat: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssistantController],
      providers: [{ provide: AssistantService, useValue: assistantService }],
    }).compile();

    controller = module.get<AssistantController>(AssistantController);
  });

  it('is protected by JwtAuthGuard', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, AssistantController) as
      | unknown[]
      | undefined;
    expect(guards).toContain(JwtAuthGuard);
  });

  it('delegates authenticated user id and trimmed question to AssistantService', async () => {
    const reply = {
      id: 'log-1',
      question: 'How do I pick a program?',
      answer: 'Open the Workouts tab to compare plans.',
      createdAt: new Date(),
      model: 'claude-haiku-5-5',
    };
    assistantService.chat.mockResolvedValue(reply);

    const req = {
      user: {
        id: 'user-1',
        name: 'Alex',
        email: 'alex@example.com',
        role: 'TRAINEE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    } as Parameters<AssistantController['chat']>[0];

    await expect(
      controller.chat(req, { question: 'How do I pick a program?' }),
    ).resolves.toEqual(reply);
    expect(assistantService.chat).toHaveBeenCalledWith(
      'user-1',
      'How do I pick a program?',
    );
  });

  it('validates AssistantChatDto via ValidationPipe', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });

    await expect(
      pipe.transform({}, { type: 'body', metatype: AssistantChatDto }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { question: '   ' },
        { type: 'body', metatype: AssistantChatDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { question: 'a'.repeat(1001) },
        { type: 'body', metatype: AssistantChatDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { question: 'Valid?', extra: 'nope' },
        { type: 'body', metatype: AssistantChatDto },
      ),
    ).rejects.toThrow(BadRequestException);

    const parsed = (await pipe.transform(
      { question: '  How do I book a trainer?  ' },
      { type: 'body', metatype: AssistantChatDto },
    )) as AssistantChatDto;
    expect(parsed.question).toBe('How do I book a trainer?');
  });
});
