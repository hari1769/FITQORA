import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { SheetSyncService } from './sheet-sync.service.js';

@Module({
  imports: [PrismaModule],
  providers: [SheetSyncService],
  exports: [SheetSyncService],
})
export class SheetSyncModule {}
