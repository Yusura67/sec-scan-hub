import { Module } from '@nestjs/common';
import { TargetsModule } from '../targets/targets.module.js';
import { ZapModule } from '../zap/zap.module.js';
import { ScansSyncService } from './scans-sync.service.js';
import { ScansController } from './scans.controller.js';
import { ScansService } from './scans.service.js';

@Module({
  imports: [TargetsModule, ZapModule],
  controllers: [ScansController],
  providers: [ScansService, ScansSyncService],
  exports: [ScansService],
})
export class ScansModule {}
