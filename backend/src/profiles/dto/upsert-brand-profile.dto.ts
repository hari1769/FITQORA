import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';
import { trimString } from '../../common/transforms.js';

export class UpsertBrandProfileDto {
  @Transform(trimString)
  @IsString({ message: 'Business name must be a string' })
  @IsNotEmpty({ message: 'Business / Brand name is required' })
  businessName: string;

  @Transform(trimString)
  @IsEmail({}, { message: 'Enter a valid email address' })
  businessEmail: string;

  @Transform(trimString)
  @IsString({ message: 'Phone number must be a string' })
  @Matches(/^\D*(?:\d\D*){10,15}$/, {
    message: 'Enter a valid 10-15 digit phone number.',
  })
  phone: string;

  @Transform(trimString)
  @IsString({ message: 'Business category must be a string' })
  @IsNotEmpty({ message: 'Business category is required' })
  category: string;
}
