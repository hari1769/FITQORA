import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AssistantController } from './assistant.controller.js';
import { AssistantService } from './assistant.service.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [AssistantController],
  providers: [AssistantService],
})
export class AssistantModule {}
