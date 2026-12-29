import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { PrismaService } from '../prisma/prisma.service.js';

export const LOGIN_EVENTS_SYNC_STATE_ID = 'login_events';
export const LOGIN_EVENTS_SHEET_RANGE_A = 'A:A';
export const LOGIN_EVENTS_SHEET_APPEND_RANGE = 'A:F';
const MAX_BATCH_SIZE = 200;
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 2000;

export type LoginSheetRow = [
  string, // eventId
  string, // name
  string, // email
  string, // role
  string, // method
  string, // createdAt ISO string
];

export interface SheetsClientAdapter {
  getExistingEventIds(sheetId: string): Promise<Set<string>>;
  appendRows(sheetId: string, rows: LoginSheetRow[]): Promise<void>;
}

export interface SheetSyncResult {
  skipped: boolean;
  appended: number;
  deduplicated: number;
}

interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
}

export function parseServiceAccountJson(
  rawJson: string | undefined,
): ServiceAccountCredentials | null {
  if (!rawJson?.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawJson) as {
      client_email?: unknown;
      private_key?: unknown;
    };
    if (
      typeof parsed.client_email !== 'string' ||
      !parsed.client_email.trim() ||
      typeof parsed.private_key !== 'string' ||
      !parsed.private_key.trim()
    ) {
      return null;
    }
    return {
      client_email: parsed.client_email.trim(),
      private_key: parsed.private_key.replace(/\\n/g, '\n'),
    };
  } catch {
    return null;
  }
}

function createGoogleSheetsAdapter(
  credentials: ServiceAccountCredentials,
): SheetsClientAdapter {
  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const sheets = google.sheets({ version: 'v4', auth });

  return {
    async getExistingEventIds(sheetId: string): Promise<Set<string>> {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: LOGIN_EVENTS_SHEET_RANGE_A,
      });
      const values = response.data.values ?? [];
      const ids = new Set<string>();
      for (const row of values) {
        const cell = row[0];
        if (typeof cell === 'string' && cell.trim()) {
          ids.add(cell.trim());
        }
      }
      return ids;
    },

    async appendRows(sheetId: string, rows: LoginSheetRow[]): Promise<void> {
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: LOGIN_EVENTS_SHEET_APPEND_RANGE,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        requestBody: {
          values: rows,
        },
      });
    },
  };
}

@Injectable()
export class SheetSyncService {
  private readonly logger = new Logger(SheetSyncService.name);
  // Single-flight lock is per server process; run a single Render instance
  // or move this lock to a PostgreSQL advisory lock before scaling out.
  private inFlight = false;
  private rerunRequested = false;
  private retryTimer: NodeJS.Timeout | null = null;
  private customAdapter: SheetsClientAdapter | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  setAdapterForTesting(adapter: SheetsClientAdapter | null): void {
    this.customAdapter = adapter;
  }

  private resolveConfig(): {
    sheetId: string;
    adapter: SheetsClientAdapter;
  } | null {
    const sheetId = this.configService.get<string>('GOOGLE_SHEET_ID')?.trim();
    if (!sheetId) {
      return null;
    }

    if (this.customAdapter) {
      return { sheetId, adapter: this.customAdapter };
    }

    const credentials = parseServiceAccountJson(
      this.configService.get<string>('GOOGLE_SERVICE_ACCOUNT_JSON'),
    );
    if (!credentials) {
      return null;
    }

    return {
      sheetId,
      adapter: createGoogleSheetsAdapter(credentials),
    };
  }

  scheduleSync(attempt = 0): void {
    if (this.retryTimer) {
      return;
    }

    void this.syncPendingEvents().catch(() => {
      if (attempt >= MAX_RETRIES) {
        return;
      }
      const delayMs = BASE_RETRY_DELAY_MS * Math.pow(2, attempt);
      this.retryTimer = setTimeout(() => {
        this.retryTimer = null;
        this.scheduleSync(attempt + 1);
      }, delayMs);
      this.retryTimer.unref?.();
    });
  }

  async syncPendingEvents(): Promise<SheetSyncResult> {
    if (this.inFlight) {
      this.rerunRequested = true;
      return { skipped: true, appended: 0, deduplicated: 0 };
    }

    const config = this.resolveConfig();
    if (!config) {
      return { skipped: true, appended: 0, deduplicated: 0 };
    }

    this.inFlight = true;
    let totalAppended = 0;
    let totalDeduplicated = 0;

    try {
      do {
        this.rerunRequested = false;

        const batchResult = await this.syncSingleBatch(
          config.sheetId,
          config.adapter,
        );
        totalAppended += batchResult.appended;
        totalDeduplicated += batchResult.deduplicated;

        if (batchResult.hadMore) {
          this.rerunRequested = true;
        }
      } while (this.rerunRequested);

      return {
        skipped: false,
        appended: totalAppended,
        deduplicated: totalDeduplicated,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(`Google Sheet sync failed (will retry): ${msg}`);
      throw error;
    } finally {
      this.inFlight = false;
    }
  }

  private async syncSingleBatch(
    sheetId: string,
    adapter: SheetsClientAdapter,
  ): Promise<{ appended: number; deduplicated: number; hadMore: boolean }> {
    const syncState = await this.prisma.sheetSyncState.findUnique({
      where: { id: LOGIN_EVENTS_SYNC_STATE_ID },
    });

    const where =
      syncState?.lastSyncedAt && syncState.lastSyncedId
        ? {
            OR: [
              { createdAt: { gt: syncState.lastSyncedAt } },
              {
                createdAt: syncState.lastSyncedAt,
                id: { gt: syncState.lastSyncedId },
              },
            ],
          }
        : undefined;

    const events = await this.prisma.loginEvent.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: MAX_BATCH_SIZE,
    });

    if (events.length === 0) {
      return { appended: 0, deduplicated: 0, hadMore: false };
    }

    const existingIds = await adapter.getExistingEventIds(sheetId);
    const rowsToAppend: LoginSheetRow[] = [];
    let deduplicated = 0;

    for (const event of events) {
      if (existingIds.has(event.id)) {
        deduplicated += 1;
        continue;
      }
      rowsToAppend.push([
        event.id,
        event.user.name,
        event.user.email,
        event.user.role ?? 'UNASSIGNED',
        event.method,
        event.createdAt.toISOString(),
      ]);
    }

    if (rowsToAppend.length > 0) {
      await adapter.appendRows(sheetId, rowsToAppend);
    }

    const lastEvent = events[events.length - 1];
    await this.prisma.sheetSyncState.upsert({
      where: { id: LOGIN_EVENTS_SYNC_STATE_ID },
      create: {
        id: LOGIN_EVENTS_SYNC_STATE_ID,
        lastSyncedAt: lastEvent.createdAt,
        lastSyncedId: lastEvent.id,
      },
      update: {
        lastSyncedAt: lastEvent.createdAt,
        lastSyncedId: lastEvent.id,
      },
    });

    return {
      appended: rowsToAppend.length,
      deduplicated,
      hadMore: events.length === MAX_BATCH_SIZE,
    };
  }
}
