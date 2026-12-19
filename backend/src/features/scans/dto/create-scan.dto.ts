import { ScanMode } from '@prisma/client';
import { IsEnum, IsUUID } from 'class-validator';

export class CreateScanDto {
  @IsUUID('4', { message: 'กรุณาระบุ targetId ให้ถูกต้อง (UUID)' })
  targetId: string;

  @IsEnum(ScanMode, { message: 'mode ต้องเป็น PASSIVE หรือ ACTIVE เท่านั้น' })
  mode: ScanMode;
}
