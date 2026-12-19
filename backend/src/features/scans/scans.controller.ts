import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateScanDto } from './dto/create-scan.dto.js';
import { ListFindingsQueryDto } from './dto/list-findings.query.js';
import { UpdateFindingStatusDto } from './dto/update-finding-status.dto.js';
import { ScansService } from './scans.service.js';

@Controller('scans')
export class ScansController {
  constructor(private readonly scansService: ScansService) {}

  @Post()
  startScan(@Body() dto: CreateScanDto) {
    return this.scansService.startScan(dto);
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.scansService.findAll(page, limit);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.scansService.findOne(id);
  }

  @Post(':id/sync')
  syncStatus(@Param('id', ParseUUIDPipe) id: string) {
    return this.scansService.syncStatus(id);
  }

  @Get(':id/findings')
  listFindings(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListFindingsQueryDto,
  ) {
    return this.scansService.listFindings(id, query);
  }

  @Patch(':id/findings/:findingId')
  updateFindingStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('findingId', ParseUUIDPipe) findingId: string,
    @Body() dto: UpdateFindingStatusDto,
  ) {
    return this.scansService.updateFindingStatus(id, findingId, dto);
  }
}
