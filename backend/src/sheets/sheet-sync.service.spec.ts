import { ConfigService } from '@nestjs/config';
import { LoginMethod, UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  LOGIN_EVENTS_SYNC_STATE_ID,
  parseServiceAccountJson,
  type SheetsClientAdapter,
  SheetSyncService,
} from './sheet-sync.service.js';

describe('SheetSyncService', () => {
  let prisma: {
    sheetSyncState: {
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
    loginEvent: {
      findMany: ReturnType<typeof vi.fn>;
    };
  };
  let configValues: Record<string, string | undefined>;
  let service: SheetSyncService;
  let adapter: {
    getExistingEventIds: ReturnType<typeof vi.fn>;
    appendRows: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prisma = {
      sheetSyncState: {
        findUnique: vi.fn().mockResolvedValue(null),
        upsert: vi.fn().mockResolvedValue({}),
      },
      loginEvent: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    };
    configValues = {
      GOOGLE_SHEET_ID: 'sheet-123',
      GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
        client_email: 'svc@example.iam.gserviceaccount.com',
        private_key: '-----BEGIN PRIVATE KEY-----\\nfake\\n-----END PRIVATE KEY-----\\n',
      }),
    };
    const configService = {
      get: vi.fn((key: string) => configValues[key]),
    } as unknown as ConfigService;

    service = new SheetSyncService(
      prisma as unknown as PrismaService,
      configService,
    );
    adapter = {
      getExistingEventIds: vi.fn().mockResolvedValue(new Set<string>()),
      appendRows: vi.fn().mockResolvedValue(undefined),
    };
    service.setAdapterForTesting(adapter as SheetsClientAdapter);
  });

  it('parses valid service account JSON from env and rejects invalid JSON', () => {
    expect(parseServiceAccountJson(undefined)).toBeNull();
    expect(parseServiceAccountJson('{bad json')).toBeNull();
    expect(parseServiceAccountJson(JSON.stringify({ client_email: 'a@b.c' }))).toBeNull();

    const parsed = parseServiceAccountJson(
      JSON.stringify({
        client_email: 'svc@example.iam.gserviceaccount.com',
        private_key: 'line1\\nline2',
      }),
    );
    expect(parsed).toEqual({
      client_email: 'svc@example.iam.gserviceaccount.com',
      private_key: 'line1\nline2',
    });
  });

  it('skips sync cleanly when GOOGLE_SHEET_ID is unset', async () => {
    configValues.GOOGLE_SHEET_ID = '';

    const result = await service.syncPendingEvents();

    expect(result).toEqual({ skipped: true, appended: 0, deduplicated: 0 });
    expect(prisma.loginEvent.findMany).not.toHaveBeenCalled();
  });

  it('appends new login events with only the 6 allowed columns and advances cursor', async () => {
    const t1 = new Date('2026-12-29T04:00:00.000Z');
    const t2 = new Date('2026-12-29T04:01:00.000Z');
    prisma.loginEvent.findMany.mockResolvedValueOnce([
      {
        id: 'evt-1',
        method: LoginMethod.PASSWORD,
        createdAt: t1,
        user: { name: 'Alice', email: 'alice@example.com', role: UserRole.TRAINEE },
      },
      {
        id: 'evt-2',
        method: LoginMethod.GOOGLE,
        createdAt: t2,
        user: { name: 'Bob', email: 'bob@example.com', role: null },
      },
    ]);

    const result = await service.syncPendingEvents();

    expect(result).toEqual({ skipped: false, appended: 2, deduplicated: 0 });
    expect(adapter.appendRows).toHaveBeenCalledWith('sheet-123', [
      ['evt-1', 'Alice', 'alice@example.com', 'TRAINEE', 'PASSWORD', t1.toISOString()],
      ['evt-2', 'Bob', 'bob@example.com', 'UNASSIGNED', 'GOOGLE', t2.toISOString()],
    ]);
    expect(prisma.sheetSyncState.upsert).toHaveBeenCalledWith({
      where: { id: LOGIN_EVENTS_SYNC_STATE_ID },
      create: {
        id: LOGIN_EVENTS_SYNC_STATE_ID,
        lastSyncedAt: t2,
        lastSyncedId: 'evt-2',
      },
      update: {
        lastSyncedAt: t2,
        lastSyncedId: 'evt-2',
      },
    });
  });

  it('prevents duplicate rows on retry when event IDs already exist in Sheet column A', async () => {
    const t1 = new Date('2026-12-29T04:00:00.000Z');
    const t2 = new Date('2026-12-29T04:01:00.000Z');
    prisma.loginEvent.findMany.mockResolvedValueOnce([
      {
        id: 'evt-1',
        method: LoginMethod.PASSWORD,
        createdAt: t1,
        user: { name: 'Alice', email: 'alice@example.com', role: UserRole.TRAINEE },
      },
      {
        id: 'evt-2',
        method: LoginMethod.GOOGLE,
        createdAt: t2,
        user: { name: 'Bob', email: 'bob@example.com', role: UserRole.TRAINER },
      },
    ]);
    adapter.getExistingEventIds.mockResolvedValueOnce(new Set(['evt-1']));

    const result = await service.syncPendingEvents();

    expect(result).toEqual({ skipped: false, appended: 1, deduplicated: 1 });
    expect(adapter.appendRows).toHaveBeenCalledWith('sheet-123', [
      ['evt-2', 'Bob', 'bob@example.com', 'TRAINER', 'GOOGLE', t2.toISOString()],
    ]);
    expect(prisma.sheetSyncState.upsert).toHaveBeenCalledTimes(1);
  });

  it('does not advance cursor when Sheets append fails', async () => {
    const t1 = new Date('2026-12-29T04:00:00.000Z');
    prisma.loginEvent.findMany.mockResolvedValueOnce([
      {
        id: 'evt-1',
        method: LoginMethod.PASSWORD,
        createdAt: t1,
        user: { name: 'Alice', email: 'alice@example.com', role: UserRole.TRAINEE },
      },
    ]);
    adapter.appendRows.mockRejectedValueOnce(new Error('Sheets 503 outage'));

    await expect(service.syncPendingEvents()).rejects.toThrow('Sheets 503 outage');
    expect(prisma.sheetSyncState.upsert).not.toHaveBeenCalled();
  });

  it('skips duplicate append when all candidate IDs already exist in Sheet', async () => {
    const t1 = new Date('2026-12-29T04:00:00.000Z');
    prisma.loginEvent.findMany.mockResolvedValueOnce([
      {
        id: 'evt-1',
        method: LoginMethod.GOOGLE,
        createdAt: t1,
        user: { name: 'Alice', email: 'alice@example.com', role: UserRole.TRAINEE },
      },
    ]);
    adapter.getExistingEventIds.mockResolvedValueOnce(new Set(['evt-1']));

    const result = await service.syncPendingEvents();

    expect(result).toEqual({ skipped: false, appended: 0, deduplicated: 1 });
    expect(adapter.appendRows).not.toHaveBeenCalled();
    expect(prisma.sheetSyncState.upsert).toHaveBeenCalledTimes(1);
  });
});
