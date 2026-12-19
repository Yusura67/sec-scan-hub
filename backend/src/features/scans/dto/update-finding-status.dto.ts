import { FindingStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateFindingStatusDto {
  @IsEnum(FindingStatus, {
    message: 'status ต้องเป็น OPEN, FIXED หรือ FALSE_POSITIVE เท่านั้น',
  })
  status: FindingStatus;
}
