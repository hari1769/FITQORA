import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/transforms.js';

export class AssistantChatDto {
  @Transform(trimString)
  @IsString({ message: 'Question must be a string' })
  @IsNotEmpty({ message: 'Question is required' })
  @MaxLength(1000, { message: 'Question must be 1000 characters or fewer' })
  question: string;
}
