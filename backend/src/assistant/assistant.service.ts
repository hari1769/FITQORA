import {
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ASSISTANT_ANTHROPIC_API_URL,
  ASSISTANT_ANTHROPIC_VERSION,
  ASSISTANT_DEFAULT_ANTHROPIC_MODEL,
  ASSISTANT_DEFAULT_GEMINI_MODEL,
  ASSISTANT_GEMINI_API_BASE,
  ASSISTANT_MAX_LOGS_PER_USER,
  ASSISTANT_RATE_LIMIT_PER_DAY,
  ASSISTANT_RATE_LIMIT_PER_MINUTE,
  ASSISTANT_RETENTION_DAYS,
  FITQORA_ASSISTANT_SYSTEM_PROMPT,
} from './assistant.constants.js';

const ONE_MINUTE_MS = 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 20_000;

const SECRET_ENV_KEYS = [
  'GEMINI_API_KEY',
  'ANTHROPIC_API_KEY',
  'JWT_SECRET',
  'DATABASE_URL',
  'ADMIN_PASSWORD',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_SERVICE_ACCOUNT_JSON',
] as const;

interface AnthropicContentBlock {
  type?: unknown;
  text?: unknown;
}

interface AnthropicMessagesResponse {
  content?: AnthropicContentBlock[];
}

interface GeminiPart {
  text?: unknown;
  thought?: unknown;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiPart[];
  };
}

interface GeminiGenerateContentResponse {
  candidates?: GeminiCandidate[];
}

export interface AssistantChatResult {
  id: string;
  question: string;
  answer: string;
  createdAt: Date;
  model: string;
}

type AssistantProvider =
  | { kind: 'gemini'; apiKey: string; model: string }
  | { kind: 'anthropic'; apiKey: string; model: string };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class AssistantService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async chat(userId: string, question: string): Promise<AssistantChatResult> {
    const provider = this.resolveProvider();
    if (!provider) {
      throw new ServiceUnavailableException(
        'AI assistant is not configured yet. Please set GEMINI_API_KEY or ANTHROPIC_API_KEY on the server.',
      );
    }

    const now = new Date();
    await this.enforceRateLimits(userId, now);

    const rawAnswer =
      provider.kind === 'gemini'
        ? await this.callGemini(provider.apiKey, provider.model, question)
        : await this.callAnthropic(provider.apiKey, provider.model, question);

    const answer = this.redactSecrets(rawAnswer).trim();
    if (!answer) {
      throw new ServiceUnavailableException(
        'AI assistant returned an empty response. Please try again.',
      );
    }

    const saved = await this.prisma.assistantChatLog.create({
      data: {
        userId,
        question,
        answer,
      },
      select: {
        id: true,
        question: true,
        answer: true,
        createdAt: true,
      },
    });

    await this.pruneLogs(userId, now);

    return {
      id: saved.id,
      question: saved.question,
      answer: saved.answer,
      createdAt: saved.createdAt,
      model: provider.model,
    };
  }

  private resolveProvider(): AssistantProvider | null {
    const geminiKey =
      this.configService.get<string>('GEMINI_API_KEY')?.trim() ?? '';
    if (geminiKey) {
      const configuredModel =
        this.configService.get<string>('GEMINI_MODEL')?.trim() ||
        ASSISTANT_DEFAULT_GEMINI_MODEL;
      return {
        kind: 'gemini',
        apiKey: geminiKey,
        model: configuredModel.replace(/^models\//, ''),
      };
    }

    const anthropicKey =
      this.configService.get<string>('ANTHROPIC_API_KEY')?.trim() ?? '';
    if (anthropicKey) {
      const configuredModel =
        this.configService.get<string>('ANTHROPIC_MODEL')?.trim() ||
        ASSISTANT_DEFAULT_ANTHROPIC_MODEL;
      return {
        kind: 'anthropic',
        apiKey: anthropicKey,
        model: configuredModel,
      };
    }

    return null;
  }

  async enforceRateLimits(userId: string, now: Date): Promise<void> {
    const oneMinuteAgo = new Date(now.getTime() - ONE_MINUTE_MS);
    const oneDayAgo = new Date(now.getTime() - ONE_DAY_MS);

    const [minuteCount, dayCount] = await Promise.all([
      this.prisma.assistantChatLog.count({
        where: {
          userId,
          createdAt: { gte: oneMinuteAgo },
        },
      }),
      this.prisma.assistantChatLog.count({
        where: {
          userId,
          createdAt: { gte: oneDayAgo },
        },
      }),
    ]);

    if (minuteCount >= ASSISTANT_RATE_LIMIT_PER_MINUTE) {
      throw new HttpException(
        `Rate limit exceeded: up to ${ASSISTANT_RATE_LIMIT_PER_MINUTE} assistant requests per minute are allowed. Please wait a moment.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (dayCount >= ASSISTANT_RATE_LIMIT_PER_DAY) {
      throw new HttpException(
        `Daily assistant limit reached: up to ${ASSISTANT_RATE_LIMIT_PER_DAY} requests per day are allowed.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async pruneLogs(userId: string, now: Date): Promise<void> {
    const retentionCutoff = new Date(
      now.getTime() - ASSISTANT_RETENTION_DAYS * ONE_DAY_MS,
    );

    await this.prisma.assistantChatLog.deleteMany({
      where: {
        createdAt: { lt: retentionCutoff },
      },
    });

    const overflowRows = await this.prisma.assistantChatLog.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: ASSISTANT_MAX_LOGS_PER_USER,
      select: { id: true },
    });

    if (overflowRows.length > 0) {
      await this.prisma.assistantChatLog.deleteMany({
        where: {
          id: { in: overflowRows.map((row) => row.id) },
        },
      });
    }
  }

  redactSecrets(text: string): string {
    let sanitized = text
      .replace(/sk-ant-[A-Za-z0-9_-]{6,}/g, '[REDACTED]')
      .replace(/AIza[A-Za-z0-9_-]{10,}/g, '[REDACTED]');

    for (const key of SECRET_ENV_KEYS) {
      const secret = this.configService.get<string>(key)?.trim();
      if (secret && secret.length >= 4) {
        sanitized = sanitized.replace(
          new RegExp(escapeRegExp(secret), 'g'),
          '[REDACTED]',
        );
      }
    }

    return sanitized;
  }

  private async callGemini(
    apiKey: string,
    model: string,
    question: string,
  ): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const url = `${ASSISTANT_GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: FITQORA_ASSISTANT_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: question }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 1024,
          },
        }),
        signal: controller.signal,
      });
    } catch {
      throw new ServiceUnavailableException(
        'AI assistant is temporarily unreachable. Please try again shortly.',
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        'AI assistant could not generate a response right now. Please try again shortly.',
      );
    }

    let payload: GeminiGenerateContentResponse;
    try {
      payload = (await response.json()) as GeminiGenerateContentResponse;
    } catch {
      throw new ServiceUnavailableException(
        'AI assistant returned an unreadable response. Please try again.',
      );
    }

    const parts = Array.isArray(payload?.candidates?.[0]?.content?.parts)
      ? payload.candidates[0].content.parts
      : [];

    const textParts = parts
      .filter(
        (part): part is { text: string; thought?: unknown } =>
          part?.thought !== true && typeof part?.text === 'string',
      )
      .map((part) => part.text.trim())
      .filter(Boolean);

    return textParts.join('\n\n');
  }

  private async callAnthropic(
    apiKey: string,
    model: string,
    question: string,
  ): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(ASSISTANT_ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': ASSISTANT_ANTHROPIC_VERSION,
        },
        body: JSON.stringify({
          model,
          max_tokens: 400,
          system: FITQORA_ASSISTANT_SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: question,
            },
          ],
        }),
        signal: controller.signal,
      });
    } catch {
      throw new ServiceUnavailableException(
        'AI assistant is temporarily unreachable. Please try again shortly.',
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        'AI assistant could not generate a response right now. Please try again shortly.',
      );
    }

    let payload: AnthropicMessagesResponse;
    try {
      payload = (await response.json()) as AnthropicMessagesResponse;
    } catch {
      throw new ServiceUnavailableException(
        'AI assistant returned an unreadable response. Please try again.',
      );
    }

    const blocks = Array.isArray(payload?.content) ? payload.content : [];
    const textParts = blocks
      .filter(
        (block): block is { type: 'text'; text: string } =>
          block?.type === 'text' && typeof block?.text === 'string',
      )
      .map((block) => block.text.trim())
      .filter(Boolean);

    return textParts.join('\n\n');
  }
}
