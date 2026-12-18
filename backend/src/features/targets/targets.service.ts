import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AllowedTarget } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateTargetDto } from './dto/create-target.dto.js';
import { UpdateTargetDto } from './dto/update-target.dto.js';
import { validateAndNormalizeTargetUrl } from './url-validator.util.js';

@Injectable()
export class TargetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(onlyActive?: boolean): Promise<AllowedTarget[]> {
    return this.prisma.allowedTarget.findMany({
      where: onlyActive ? { isActive: true } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<AllowedTarget> {
    const target = await this.prisma.allowedTarget.findUnique({
      where: { id },
    });
    if (!target) {
      throw new NotFoundException('ไม่พบเป้าหมายที่ระบุใน Allowlist');
    }
    return target;
  }

  async create(dto: CreateTargetDto): Promise<AllowedTarget> {
    const normalizedUrl = validateAndNormalizeTargetUrl(dto.baseUrl);

    const existing = await this.prisma.allowedTarget.findUnique({
      where: { baseUrl: normalizedUrl },
    });
    if (existing) {
      throw new ConflictException('URL นี้มีอยู่ใน Allowlist แล้ว');
    }

    return this.prisma.allowedTarget.create({
      data: {
        name: dto.name.trim(),
        baseUrl: normalizedUrl,
        description: dto.description?.trim() || null,
      },
    });
  }

  async update(id: string, dto: UpdateTargetDto): Promise<AllowedTarget> {
    await this.findOne(id);

    return this.prisma.allowedTarget.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description.trim() || null }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    await this.findOne(id);
    await this.prisma.allowedTarget.delete({ where: { id } });
    return { deleted: true, id };
  }
}
