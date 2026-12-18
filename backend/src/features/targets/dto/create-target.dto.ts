import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTargetDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุชื่อระบบหรือเป้าหมาย' })
  @MaxLength(120)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุ URL ของเป้าหมาย' })
  @MaxLength(500)
  baseUrl: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
