import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { trimString } from '../../common/transforms.js';

export class UpsertTrainerProfileDto {
  @Transform(trimString)
  @IsString({ message: 'Full name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  fullName: string;

  @Transform(trimString)
  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;

  @Transform(trimString)
  @IsString({ message: 'Phone number must be a string' })
  @Matches(/^\D*(?:\d\D*){10,15}$/, {
    message: 'Enter a valid 10-15 digit phone number.',
  })
  phone: string;

  @Transform(trimString)
  @IsString({ message: 'Specialization must be a string' })
  @IsNotEmpty({ message: 'Specialization is required' })
  specialization: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return 0;
    }
    return typeof value === 'string' ? Number(value) : value;
  })
  @IsInt({ message: 'Hourly rate must be a whole number' })
  @Min(0, { message: 'Hourly rate cannot be negative' })
  hourlyRateInr?: number;
}
