import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { SafeUser } from '../auth/jwt.strategy.js';
import { AssistantService } from './assistant.service.js';
import { AssistantChatDto } from './dto/assistant-chat.dto.js';

interface AuthenticatedRequest extends Request {
  user: SafeUser;
}

@Controller('api/v1/assistant')
@UseGuards(JwtAuthGuard)
export class AssistantController {
  constructor(private readonly assistantService: AssistantService) {}

  @Post('chat')
  @HttpCode(200)
  chat(@Req() req: AuthenticatedRequest, @Body() dto: AssistantChatDto) {
    return this.assistantService.chat(req.user.id, dto.question);
  }
}
