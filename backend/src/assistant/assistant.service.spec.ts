import {
  HttpException,
  HttpStatus,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ASSISTANT_DEFAULT_ANTHROPIC_MODEL,
  ASSISTANT_DEFAULT_GEMINI_MODEL,
  ASSISTANT_MAX_LOGS_PER_USER,
  ASSISTANT_RATE_LIMIT_PER_DAY,
  ASSISTANT_RATE_LIMIT_PER_MINUTE,
  ASSISTANT_RETENTION_DAYS,
  FITQORA_ASSISTANT_SYSTEM_PROMPT,
} from './assistant.constants.js';
import { AssistantService } from './assistant.service.js';

describe('AssistantService', () => {
  let service: AssistantService;
  let prisma: {
    assistantChatLog: {
      count: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
  };
  let envMap: Record<string, string | undefined>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    envMap = {
      GEMINI_API_KEY: 'AIzaSyntheticTestKeyValue9876543210',
      ANTHROPIC_API_KEY: undefined,
      JWT_SECRET: 'synthetic-jwt-secret-value-xyz',
      DATABASE_URL: 'postgresql://synthetic:secret@localhost:5432/fitqora',
      ADMIN_PASSWORD: 'synthetic-admin-password-value',
    };

    prisma = {
      assistantChatLog: {
        count: vi.fn().mockResolvedValue(0),
        create: vi.fn().mockImplementation(
          ({
            data,
          }: {
            data: { userId: string; question: string; answer: string };
          }) =>
            Promise.resolve({
              id: 'chat-1',
              question: data.question,
              answer: data.answer,
              createdAt: new Date('2026-12-28T12:00:00.000Z'),
            }),
        ),
        deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
        findMany: vi.fn().mockResolvedValue([]),
      },
    };

    const configService = {
      get: vi.fn((key: string) => envMap[key]),
    };

    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssistantService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AssistantService>(AssistantService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps retention longer than 1 day (>= 7 days) and row cap >= daily limit', () => {
    expect(ASSISTANT_RETENTION_DAYS).toBeGreaterThanOrEqual(7);
    expect(ASSISTANT_MAX_LOGS_PER_USER).toBeGreaterThanOrEqual(
      ASSISTANT_RATE_LIMIT_PER_DAY,
    );
    expect(FITQORA_ASSISTANT_SYSTEM_PROMPT).toMatch(/FITQORA/i);
    expect(FITQORA_ASSISTANT_SYSTEM_PROMPT).toMatch(/doctor|healthcare/i);
  });

  it('returns 503 when both GEMINI_API_KEY and ANTHROPIC_API_KEY are missing and does not log or call fetch', async () => {
    envMap.GEMINI_API_KEY = '';
    envMap.ANTHROPIC_API_KEY = '';

    await expect(
      service.chat('user-1', 'What workout should I start?'),
    ).rejects.toThrow(ServiceUnavailableException);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();
    expect(prisma.assistantChatLog.count).not.toHaveBeenCalled();
  });

  it('returns 429 when per-minute limit is reached and does not log failed request', async () => {
    prisma.assistantChatLog.count
      .mockResolvedValueOnce(ASSISTANT_RATE_LIMIT_PER_MINUTE)
      .mockResolvedValueOnce(ASSISTANT_RATE_LIMIT_PER_MINUTE);

    try {
      await service.chat('user-1', 'How do I log a workout?');
      expect.fail('Expected 429 HttpException');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    expect(fetchMock).not.toHaveBeenCalled();
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();
  });

  it('returns 429 when per-day limit is reached and does not log failed request', async () => {
    prisma.assistantChatLog.count
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(ASSISTANT_RATE_LIMIT_PER_DAY);

    try {
      await service.chat('user-1', 'How do I book a trainer?');
      expect.fail('Expected 429 HttpException');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    expect(fetchMock).not.toHaveBeenCalled();
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();
  });

  it('does not log failed Gemini responses, network failures, or empty candidates', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
    });
    await expect(service.chat('user-1', 'Hello')).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();

    fetchMock.mockRejectedValueOnce(new Error('network down'));
    await expect(service.chat('user-1', 'Hello')).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ candidates: [] }),
    });
    await expect(service.chat('user-1', 'Hello')).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect(prisma.assistantChatLog.create).not.toHaveBeenCalled();
  });

  it('calls Google AI Studio with x-goog-api-key header, strips thought parts, and saves chat log', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          candidates: [
            {
              content: {
                parts: [
                  { text: 'internal reasoning', thought: true },
                  { text: 'Open Trainee -> Workouts to begin Strength Foundations.' },
                ],
              },
            },
          ],
        }),
    });

    const result = await service.chat('user-1', 'Where are workouts?');

    expect(result.model).toBe(ASSISTANT_DEFAULT_GEMINI_MODEL);
    expect(result.answer).toBe(
      'Open Trainee -> Workouts to begin Strength Foundations.',
    );

    const requestUrl = fetchMock.mock.calls[0][0] as string;
    const requestInit = fetchMock.mock.calls[0][1] as {
      headers: Record<string, string>;
      body: string;
    };
    expect(requestUrl).toContain(
      `https://generativelanguage.googleapis.com/v1beta/models/${ASSISTANT_DEFAULT_GEMINI_MODEL}:generateContent`,
    );
    expect(requestUrl).not.toContain(envMap.GEMINI_API_KEY!);
    expect(requestInit.headers['x-goog-api-key']).toBe(envMap.GEMINI_API_KEY);
    expect(prisma.assistantChatLog.create).toHaveBeenCalledTimes(1);
  });

  it('uses configured GEMINI_MODEL and strips optional models/ prefix', async () => {
    envMap.GEMINI_MODEL = 'models/gemini-2.5-flash';
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          candidates: [
            { content: { parts: [{ text: 'Open Trainee -> Trainers.' }] } },
          ],
        }),
    });

    const result = await service.chat('user-1', 'How do I book?');
    expect(result.model).toBe('gemini-2.5-flash');
    expect(fetchMock.mock.calls[0][0]).toContain(
      '/models/gemini-2.5-flash:generateContent',
    );
  });

  it('falls back to Anthropic Messages API when GEMINI_API_KEY is unset and ANTHROPIC_API_KEY is set', async () => {
    envMap.GEMINI_API_KEY = '';
    envMap.ANTHROPIC_API_KEY = 'sk-ant-synthetic-test-key-987654';
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          content: [{ type: 'text', text: 'Go to Trainee -> Workouts.' }],
        }),
    });

    const res = await service.chat('user-1', 'Where are workouts?');
    expect(res.model).toBe(ASSISTANT_DEFAULT_ANTHROPIC_MODEL);
    expect(res.answer).toBe('Go to Trainee -> Workouts.');
  });

  it('never sends GEMINI_API_KEY, ANTHROPIC_API_KEY, or other secrets in prompt/URL and redacts secrets from answers', async () => {
    envMap.ANTHROPIC_API_KEY = 'sk-ant-synthetic-test-key-987654';
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: `Check Workouts. Never share ${envMap.GEMINI_API_KEY} or ${envMap.ANTHROPIC_API_KEY} or ${envMap.JWT_SECRET} or ${envMap.DATABASE_URL} or ${envMap.ADMIN_PASSWORD}.`,
                  },
                ],
              },
            },
          ],
        }),
    });

    const result = await service.chat(
      'user-1',
      'Where do I find strength workouts?',
    );

    const requestUrl = fetchMock.mock.calls[0][0] as string;
    const requestInit = fetchMock.mock.calls[0][1] as {
      headers: Record<string, string>;
      body: string;
    };
    expect(requestUrl).not.toContain(envMap.GEMINI_API_KEY!);
    expect(requestInit.body).not.toContain(envMap.GEMINI_API_KEY!);
    expect(requestInit.body).not.toContain(envMap.ANTHROPIC_API_KEY!);
    expect(requestInit.body).not.toContain(envMap.JWT_SECRET!);
    expect(requestInit.body).not.toContain(envMap.DATABASE_URL!);
    expect(requestInit.body).not.toContain(envMap.ADMIN_PASSWORD!);

    expect(result.answer).not.toContain(envMap.GEMINI_API_KEY!);
    expect(result.answer).not.toContain(envMap.ANTHROPIC_API_KEY!);
    expect(result.answer).not.toContain(envMap.JWT_SECRET!);
    expect(result.answer).not.toContain(envMap.DATABASE_URL!);
    expect(result.answer).not.toContain(envMap.ADMIN_PASSWORD!);
    expect(result.answer).toContain('[REDACTED]');

    const createCall = prisma.assistantChatLog.create.mock.calls[0][0] as {
      data: { answer: string };
    };
    expect(createCall.data.answer).toBe(result.answer);
  });

  it('prunes logs older than retention age and deletes overflow beyond per-user cap', async () => {
    const now = new Date('2026-12-28T12:00:00.000Z');
    const expectedCutoff = new Date(
      now.getTime() - ASSISTANT_RETENTION_DAYS * 24 * 60 * 60 * 1000,
    );
    prisma.assistantChatLog.findMany.mockResolvedValueOnce([
      { id: 'old-overflow-1' },
      { id: 'old-overflow-2' },
    ]);

    await service.pruneLogs('user-1', now);

    expect(prisma.assistantChatLog.deleteMany).toHaveBeenNthCalledWith(1, {
      where: {
        createdAt: { lt: expectedCutoff },
      },
    });
    expect(prisma.assistantChatLog.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: ASSISTANT_MAX_LOGS_PER_USER,
      select: { id: true },
    });
    expect(prisma.assistantChatLog.deleteMany).toHaveBeenNthCalledWith(2, {
      where: {
        id: { in: ['old-overflow-1', 'old-overflow-2'] },
      },
    });
  });
});
