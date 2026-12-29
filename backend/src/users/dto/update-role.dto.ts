import { IsEnum } from 'class-validator';
import { UserRole } from '../../generated/prisma/enums.js';

export class UpdateRoleDto {
  @IsEnum(UserRole, {
    message: 'Role must be one of: TRAINEE, TRAINER, BRAND, ADMIN',
  })
  role: UserRole;
}
