import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateTargetDto } from './dto/create-target.dto.js';
import { UpdateTargetDto } from './dto/update-target.dto.js';
import { TargetsService } from './targets.service.js';

@Controller('targets')
export class TargetsController {
  constructor(private readonly targetsService: TargetsService) {}

  @Get()
  findAll(@Query('activeOnly') activeOnly?: string) {
    return this.targetsService.findAll(activeOnly === 'true');
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.targetsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTargetDto) {
    return this.targetsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTargetDto,
  ) {
    return this.targetsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.targetsService.remove(id);
  }
}
